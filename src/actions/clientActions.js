import {
  createPeople as apiCreatePeople,
  getPeople as apiGetPeople,
  updatePeople as apiUpdatePeople,
  deletePeople as apiDeletePeople,
} from '../services/apiFunctions';

export const FETCH_CLIENTS = 'FETCH_CLIENTS';
export const SET_CLIENTS = 'SET_CLIENTS';
export const ADD_CLIENT = 'ADD_CLIENT';
export const UPDATE_CLIENT = 'UPDATE_CLIENT';
export const DELETE_CLIENT = 'DELETE_CLIENT';

export const setClients = (clients) => ({
  type: SET_CLIENTS,
  payload: clients,
});

export const addClient = (client) => ({
  type: ADD_CLIENT,
  payload: client,
});

export const updateClientAction = (client) => ({
  type: UPDATE_CLIENT,
  payload: client,
});

export const deleteClientAction = (id) => ({
  type: DELETE_CLIENT,
  payload: id,
});

export const fetchClients = (token, filter = {}) => {
  return async (dispatch) => {
    try {
      const clients = await apiGetPeople(token, filter);
      dispatch(setClients(clients));
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };
};

export const createClient = (clientData, token) => {
  return async (dispatch) => {
    try {
      const newClient = await apiCreatePeople(clientData, token);
      dispatch(addClient(newClient));
    } catch (error) {
      console.error('Error creating client:', error);
    }
  };
};

export const updateClient = (id, clientData, token) => {
  return async (dispatch) => {
    try {
      const updatedClient = await apiUpdatePeople(id, clientData, token);
      dispatch(updateClientAction(updatedClient));
    } catch (error) {
      console.error('Error updating client:', error);
    }
  };
};

export const deleteClient = (id, token) => {
  return async (dispatch) => {
    try {
      await apiDeletePeople(id, token);
      dispatch(deleteClientAction(id));
    } catch (error) {
      console.error('Error deleting client:', error);
    }
  };
};