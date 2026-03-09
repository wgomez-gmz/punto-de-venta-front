import {
  getFormByKey as apiGetFormByKey,
  updateFormField as apiUpdateFormField,
  createFormField as apiCreateFormField,
  deleteFormField as apiDeleteFormField,
  updateFormFieldOption as apiUpdateFormFieldOption,
  createFormFieldOption as apiCreateFormFieldOption,
  deleteFormFieldOption as apiDeleteFormFieldOption,
} from '../services/apiFunctions';

export const FETCH_FORM = 'FETCH_FORM';
export const SET_FORM = 'SET_FORM';
export const UPDATE_FORM_FIELD = 'UPDATE_FORM_FIELD';
export const ADD_FORM_FIELD = 'ADD_FORM_FIELD';
export const DELETE_FORM_FIELD = 'DELETE_FORM_FIELD';
export const UPDATE_FORM_FIELD_OPTION = 'UPDATE_FORM_FIELD_OPTION';
export const ADD_FORM_FIELD_OPTION = 'ADD_FORM_FIELD_OPTION';
export const DELETE_FORM_FIELD_OPTION = 'DELETE_FORM_FIELD_OPTION';

export const setForm = (form) => ({
  type: SET_FORM,
  payload: form,
});

export const updateFormFieldAction = (field) => ({
  type: UPDATE_FORM_FIELD,
  payload: field,
});

export const addFormField = (field) => ({
  type: ADD_FORM_FIELD,
  payload: field,
});

export const deleteFormFieldAction = (fieldId) => ({
  type: DELETE_FORM_FIELD,
  payload: fieldId,
});

export const updateFormFieldOptionAction = (option) => ({
  type: UPDATE_FORM_FIELD_OPTION,
  payload: option,
});

export const addFormFieldOption = (option) => ({
  type: ADD_FORM_FIELD_OPTION,
  payload: option,
});

export const deleteFormFieldOptionAction = (optionId) => ({
  type: DELETE_FORM_FIELD_OPTION,
  payload: optionId,
});

export const fetchForm = (key, token) => {
  return async (dispatch) => {
    try {
      const form = await apiGetFormByKey(key, token);
      // Deep clone to avoid mutations
      const clonedForm = JSON.parse(JSON.stringify(form));
      dispatch(setForm(clonedForm));
    } catch (error) {
      console.error('Error fetching form:', error);
    }
  };
};

export const updateFormField = (fieldId, fieldData, token) => {
  return async (dispatch) => {
    try {
      const updatedField = await apiUpdateFormField(fieldId, fieldData, token);
      dispatch(updateFormFieldAction(updatedField));
    } catch (error) {
      console.error('Error updating form field:', error);
    }
  };
};

export const createFormField = (formId, fieldData, token) => {
  return async (dispatch) => {
    try {
      const newField = await apiCreateFormField(formId, fieldData, token);
      dispatch(addFormField(newField));
    } catch (error) {
      console.error('Error creating form field:', error);
    }
  };
};

export const deleteFormField = (fieldId, token) => {
  return async (dispatch) => {
    try {
      await apiDeleteFormField(fieldId, token);
      dispatch(deleteFormFieldAction(fieldId));
    } catch (error) {
      console.error('Error deleting form field:', error);
    }
  };
};

export const updateFormFieldOption = (optionId, optionData, token) => {
  return async (dispatch) => {
    try {
      const updatedOption = await apiUpdateFormFieldOption(optionId, optionData, token);
      dispatch(updateFormFieldOptionAction(updatedOption));
    } catch (error) {
      console.error('Error updating form field option:', error);
    }
  };
};

export const createFormFieldOption = (fieldId, optionData, token) => {
  return async (dispatch) => {
    try {
      const newOption = await apiCreateFormFieldOption(fieldId, optionData, token);
      dispatch(addFormFieldOption(newOption));
    } catch (error) {
      console.error('Error creating form field option:', error);
    }
  };
};

export const deleteFormFieldOption = (optionId, token) => {
  return async (dispatch) => {
    try {
      await apiDeleteFormFieldOption(optionId, token);
      dispatch(deleteFormFieldOptionAction(optionId));
    } catch (error) {
      console.error('Error deleting form field option:', error);
    }
  };
};