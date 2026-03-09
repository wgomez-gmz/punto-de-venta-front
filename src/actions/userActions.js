import {
  loginUser as apiLoginUser,
  createUser as apiCreateUser,
  getUsers as apiGetUsers,
  updateUser as apiUpdateUser,
  deleteUser as apiDeleteUser,
} from '../services/apiFunctions';

export const LOGIN_USER = 'LOGIN_USER';
export const LOGOUT_USER = 'LOGOUT_USER';
export const SET_USERS = 'SET_USERS';
export const ADD_USER = 'ADD_USER';
export const UPDATE_USER = 'UPDATE_USER';
export const DELETE_USER = 'DELETE_USER';

export const loginUserAction = (user, token) => ({
  type: LOGIN_USER,
  payload: { user, token },
});

export const logoutUser = () => ({
  type: LOGOUT_USER,
});

export const setUsers = (users) => ({
  type: SET_USERS,
  payload: users,
});

export const addUser = (user) => ({
  type: ADD_USER,
  payload: user,
});

export const updateUserAction = (user) => ({
  type: UPDATE_USER,
  payload: user,
});

export const deleteUserAction = (id) => ({
  type: DELETE_USER,
  payload: id,
});

export const loginUser = (credentials) => {
  return async (dispatch) => {
    try {
      const response = await apiLoginUser(credentials);
      const { token, user } = response;
      // Return the response for component to handle token storage and redirect
      return response;
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  };
};

export const createUser = (userData) => {
  return async (dispatch) => {
    try {
      const newUser = await apiCreateUser(userData);
      dispatch(addUser(newUser));
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };
};

export const fetchUsers = (token, filter = {}) => {
  return async (dispatch) => {
    try {
      const users = await apiGetUsers(token, filter);
      dispatch(setUsers(users));
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };
};

export const updateUser = (id, userData, token) => {
  return async (dispatch) => {
    try {
      const updatedUser = await apiUpdateUser(id, userData, token);
      dispatch(updateUserAction(updatedUser));
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };
};

export const deleteUser = (id, token) => {
  return async (dispatch) => {
    try {
      await apiDeleteUser(id, token);
      dispatch(deleteUserAction(id));
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };
};