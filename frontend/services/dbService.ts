
import { Contact, Task, Interaction } from '../types';

const API_BASE_URL = '/api';

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Error desconocido' }));
    throw new Error(error.message || `Error HTTP: ${response.status}`);
  }
  return response.json();
};

export const db = {
  getContacts: async (): Promise<Contact[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts`);
      return await handleResponse(response);
    } catch (error) {
      console.error("Error recuperando contactos:", error);
      return [];
    }
  },

  saveContact: async (contact: Partial<Contact>): Promise<Contact> => {
    const response = await fetch(`${API_BASE_URL}/contacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contact)
    });
    return await handleResponse(response);
  },

  getTasks: async (contactId?: string): Promise<Task[]> => {
    const url = contactId 
      ? `${API_BASE_URL}/tasks?contactId=${contactId}` 
      : `${API_BASE_URL}/tasks`;
    const response = await fetch(url);
    return await handleResponse(response);
  },

  saveTask: async (task: Partial<Task>): Promise<Task> => {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    return await handleResponse(response);
  },

  getInteractions: async (contactId?: string): Promise<Interaction[]> => {
    const url = contactId 
      ? `${API_BASE_URL}/interactions?contactId=${contactId}` 
      : `${API_BASE_URL}/interactions`;
    const response = await fetch(url);
    return await handleResponse(response);
  },

  saveInteraction: async (interaction: Partial<Interaction>): Promise<Interaction> => {
    const response = await fetch(`${API_BASE_URL}/interactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(interaction)
    });
    return await handleResponse(response);
  },

  getGoals: async (): Promise<any> => {
    try {
      const response = await fetch(`${API_BASE_URL}/goals`);
      return await handleResponse(response);
    } catch (err) {
      return {};
    }
  },

  saveGoals: async (goals: any): Promise<void> => {
    await fetch(`${API_BASE_URL}/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(goals)
    });
  }
};
