import {
  createCategory as apiCreateCategory,
  getCategories as apiGetCategories,
  updateCategory as apiUpdateCategory,
  deleteCategory as apiDeleteCategory,
} from '../services/apiFunctions';

export const FETCH_CATEGORIES = 'FETCH_CATEGORIES';
export const SET_CATEGORIES = 'SET_CATEGORIES';
export const ADD_CATEGORY = 'ADD_CATEGORY';
export const UPDATE_CATEGORY = 'UPDATE_CATEGORY';
export const DELETE_CATEGORY = 'DELETE_CATEGORY';

export const setCategories = (categories) => ({
  type: SET_CATEGORIES,
  payload: categories,
});

export const addCategory = (category) => ({
  type: ADD_CATEGORY,
  payload: category,
});

export const updateCategoryAction = (category) => ({
  type: UPDATE_CATEGORY,
  payload: category,
});

export const deleteCategoryAction = (id) => ({
  type: DELETE_CATEGORY,
  payload: id,
});

export const fetchCategories = (token, filter = {}) => {
  return async (dispatch) => {
    try {
      const categories = await apiGetCategories(token, filter);
      dispatch(setCategories(categories));
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };
};

export const createCategory = (categoryData, token) => {
  return async (dispatch) => {
    try {
      const newCategory = await apiCreateCategory(categoryData, token);
      dispatch(addCategory(newCategory));
    } catch (error) {
      console.error('Error creating category:', error);
    }
  };
};

export const updateCategory = (id, categoryData, token) => {
  return async (dispatch) => {
    try {
      const updatedCategory = await apiUpdateCategory(id, categoryData, token);
      dispatch(updateCategoryAction(updatedCategory));
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };
};

export const deleteCategory = (id, token) => {
  return async (dispatch) => {
    try {
      await apiDeleteCategory(id, token);
      dispatch(deleteCategoryAction(id));
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };
};