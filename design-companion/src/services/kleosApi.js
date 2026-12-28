// Set VITE_API_URL to the deployed backend; without it the app uses the local one.
export const BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
export const VOICE_URL = `${BASE_URL.replace(/^http/, 'ws')}/ws/voice`;

export async function generateDesignBrief(projectType, brief) {
    const response = await fetch(`${BASE_URL}/api/design-brief`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_type: projectType, brief }),
    });
    if (!response.ok) throw new Error('Failed to generate mood board');
    return response.json();
}

export async function generateBrief(projectName, text) {
    const response = await fetch(`${BASE_URL}/api/brief`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_name: projectName, text }),
    });

    if (!response.ok) {
        throw new Error('Failed to generate brief');
    }

    return response.json();
}
