import asyncio
import json
import time
from types import SimpleNamespace

import httpx
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

import main

MOOD_BOARD = {
    "aesthetic": "Warm Minimalism",
    "design_keywords": ["warm", "rustic", "calm", "clay"],
    "color_palette": [{"hex": "#AA5500", "mood": "earthy"}, {"hex": "#FFEECC", "mood": "soft"}],
}
DIRECTIONS = {"directions": [
    {"name": n, "description": "d", "keywords": [n, "b", "c"]} for n in ("one", "two", "three")
]}


@pytest.fixture
def model(monkeypatch):
    """Replaces the AI client. Set model.reply; calls are recorded in model.calls."""
    state = SimpleNamespace(reply="", calls=[], delay=0)

    async def create(**kwargs):
        state.calls.append({**kwargs, "messages": list(kwargs["messages"])})
        await asyncio.sleep(state.delay)
        return SimpleNamespace(content=[SimpleNamespace(text=state.reply)])

    monkeypatch.setattr(main, "anthropic_client", SimpleNamespace(messages=SimpleNamespace(create=create)))
    return state


@pytest.fixture
def outside(monkeypatch):
    """Answers every outside HTTP call locally, so tests never touch the network."""
    state = SimpleNamespace(requests=[], delay=0, down=False)

    async def handler(request: httpx.Request) -> httpx.Response:
        state.requests.append(request)
        await asyncio.sleep(state.delay)
        if state.down:
            raise httpx.ConnectError("down")
        match request.url.host:
            case "colormind.io":
                return httpx.Response(200, json={"result": [[255, 0, 16]]})
            case "www.thecolorapi.com":
                return httpx.Response(200, json={"name": {"value": "Clay"}})
            case "api.pexels.com":
                src = {"medium": "m", "small": "s", "large2x": "l"}
                return httpx.Response(200, json={"photos": [
                    {"src": src, "photographer": "Ada", "photographer_url": "p", "url": "u"}]})
            case "api.elevenlabs.io":
                return httpx.Response(200, content=b"mp3")
            case "api.pinterest.com" if request.url.path.endswith("token"):
                return httpx.Response(200, json={"access_token": "t"})
            case "api.pinterest.com":
                return httpx.Response(200, json={"items": [
                    {"id": "1", "title": "Pin", "media": {"images": {"400x300": {"url": "x"}}}}]})
            case "api.unsplash.com":
                photo = {"urls": {"regular": "r", "thumb": "t"}, "links": {"html": "h"},
                         "user": {"name": "Uma", "links": {"html": "h"}}}
                return httpx.Response(200, json={"results": [photo] * int(request.url.params["per_page"])})
        raise AssertionError(f"Unexpected call to {request.url}")

    monkeypatch.setattr(main, "http_client", httpx.AsyncClient(transport=httpx.MockTransport(handler)))
    monkeypatch.setattr(main, "_pinterest_token", None)
    return state


@pytest.fixture
def client():
    return TestClient(main.app)


def test_health(client):
    assert client.get("/").json() == {"status": "Kleos backend is running"}


def test_cors_allows_the_app_and_nobody_else(client):
    ok = client.get("/", headers={"Origin": "http://localhost:5173"})
    other = client.get("/", headers={"Origin": "https://example.com"})
    assert ok.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "access-control-allow-origin" not in other.headers


@pytest.mark.parametrize("raw", ['{"a": 1}', '```json\n{"a": 1}\n```', '```\n{"a": 1}\n```'])
def test_parse_model_json(raw):
    assert main.parse_model_json(raw) == {"a": 1}


def test_parse_model_json_rejects_text():
    with pytest.raises(HTTPException) as err:
        main.parse_model_json("Sorry, no.")
    assert err.value.status_code == 502


@pytest.mark.parametrize(("text", "section"), [
    ("go home", "home"), ("Start brief", "brief"), ("open my library", "projects"),
    ("account", "settings"), ("hello there", None),
])
def test_detect_route(text, section):
    assert main.detect_route(text) == section


def test_design_brief(client, model, outside):
    model.reply = json.dumps(MOOD_BOARD)
    body = client.post("/api/design-brief", json={"brief": "Coffee shop", "project_type": "Brand"}).json()
    assert [c["name"] for c in body["color_palette"]] == ["Clay", "Clay"]
    assert body["colormind_palette"] == ["#ff0010"]
    assert body["images"][0]["credit"] == "Ada"
    assert model.calls[0]["messages"][0]["content"] == "Project Type: Brand\nBrief: Coffee shop"


def test_design_brief_survives_outside_apis_being_down(client, model, outside):
    model.reply = json.dumps(MOOD_BOARD)
    outside.down = True
    resp = client.post("/api/design-brief", json={"brief": "x"})
    assert resp.status_code == 200
    assert resp.json()["images"] == []


def test_design_brief_bad_reply_is_502(client, model, outside):
    model.reply = "not json"
    assert client.post("/api/design-brief", json={"brief": "x"}).status_code == 502


def test_brief_fills_each_direction_with_four_images(client, model, outside):
    model.reply = json.dumps(DIRECTIONS)
    body = client.post("/api/brief", json={"text": "x", "project_name": "y"}).json()
    for direction in body["directions"]:
        assert [i["platform"] for i in direction["images"]] == ["Pinterest", "Unsplash", "Unsplash", "Unsplash"]
    assert sum(r.url.path.endswith("token") for r in outside.requests) == 1


def test_brief_fetches_directions_in_parallel(model, outside):
    model.reply = json.dumps(DIRECTIONS)
    outside.delay = 0.2
    start = time.perf_counter()
    asyncio.run(main.generate_brief(main.BriefRequest(text="x", project_name="y")))
    # token + Pinterest + Unsplash = 3 waits. One direction at a time would be 7 (1.4 s).
    assert time.perf_counter() - start < 1.0


def test_ai_call_does_not_block_other_requests(model, outside):
    model.reply = json.dumps(MOOD_BOARD)
    model.delay = 0.3

    async def two_at_once():
        request = main.DesignBriefRequest(brief="x")
        await asyncio.gather(main.design_brief(request), main.design_brief(request))

    start = time.perf_counter()
    asyncio.run(two_at_once())
    assert time.perf_counter() - start < 0.55


def receive_until_idle(ws):
    messages = []
    while True:
        messages.append(ws.receive_json())
        if messages[-1] == {"type": "state", "value": "idle"}:
            return messages


def test_voice_ignores_raw_audio_and_keeps_the_connection(client, outside):
    with client.websocket_connect("/ws/voice") as ws:
        ws.send_bytes(b"\x00\x01" * 128)
        ws.send_json({"type": "ready"})
        assert any(m["type"] == "audio" for m in receive_until_idle(ws))


def test_voice_routes_without_the_model(client, model, outside):
    with client.websocket_connect("/ws/voice") as ws:
        ws.send_json({"type": "transcript", "text": "take me home"})
        assert {"type": "route", "section": "home"} in receive_until_idle(ws)
    assert model.calls == []


def test_voice_fills_the_brief(client, model, outside):
    model.reply = "Love it. [ACTION:brief][NAME:Packaging][BRIEF:Tea tins]"
    with client.websocket_connect("/ws/voice") as ws:
        ws.send_json({"type": "transcript", "text": "I need tea tins"})
        messages = receive_until_idle(ws)
    assert {"type": "brief_fill", "projectName": "Packaging", "briefText": "Tea tins"} in messages


def test_voice_history_stays_short_and_starts_with_the_user(client, model, outside):
    model.reply = "Sure."
    with client.websocket_connect("/ws/voice") as ws:
        for i in range(8):
            ws.send_json({"type": "transcript", "text": f"thought {i}"})
            receive_until_idle(ws)
    last = model.calls[-1]["messages"]
    assert len(last) == 9
    assert last[0]["role"] == last[-1]["role"] == "user"
