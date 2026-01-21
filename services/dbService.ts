
import { Contact, Task, Interaction, UserAccount } from '../types';

/**
 * CONFIGURACIÓN DE CONEXIÓN (Para el Backend)
 * DB: AXIS_CRM
 * USER: axis
 * PASS: 123456789
 * PORT: 5432
 * 
 * NOTA: El frontend consume esta base de datos a través de una API REST.
 */

const API_BASE_URL = '/api';

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Error desconocido' }));
    throw new Error(error.message || `Error HTTP: ${response.status}`);
  }
  return response.json();
};

export const db = {
  // Contactos
  getContacts: async (): Promise<Contact[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts`);
      return await handleResponse(response);
    } catch (error) {
      console.error("Error recuperando contactos de Postgres:", error);
      // Fallback a localStorage para desarrollo local si la API no responde
      const local = localStorage.getItem('axis_contacts_v1');
      return local ? JSON.parse(local) : [];
    }
  },

  saveContact: async (contact: Partial<Contact>): Promise<Contact> => {
    const method = contact.id ? 'PUT' : 'POST';
    const url = contact.id ? `${API_BASE_URL}/contacts/${contact.id}` : `${API_BASE_URL}/contacts`;
    
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contact)
    });
    return await handleResponse(response);
  },

  // Tareas
  getTasks: async (contactId?: string): Promise<Task[]> => {
    const url = contactId 
      ? `${API_BASE_URL}/tasks?contactId=${contactId}` 
      : `${API_BASE_URL}/tasks`;
    const response = await fetch(url);
    return await handleResponse(response);
  },

  saveTask: async (task: Partial<Task>): Promise<Task> => {
    const method = task.id ? 'PUT' : 'POST';
    const url = task.id ? `${API_BASE_URL}/tasks/${task.id}` : `${API_BASE_URL}/tasks`;
    
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    return await handleResponse(response);
  },

  // Interacciones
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

  // Metas
  getGoals: async (): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/goals`);
    return await handleResponse(response);
  },

  saveGoals: async (goals: any): Promise<void> => {
    await fetch(`${API_BASE_URL}/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(goals)
    });
  }
};
