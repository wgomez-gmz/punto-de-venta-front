import {
  SET_FORM,
  UPDATE_FORM_FIELD,
  ADD_FORM_FIELD,
  DELETE_FORM_FIELD,
  UPDATE_FORM_FIELD_OPTION,
  ADD_FORM_FIELD_OPTION,
  DELETE_FORM_FIELD_OPTION,
} from '../actions/formActions';

const initialState = {
  form: null,
  loading: false,
};

const formReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_FORM:
      return {
        ...state,
        form: action.payload,
        loading: false,
      };
    case UPDATE_FORM_FIELD:
      if (!state.form || !state.form.campoFormularios) return state;
      return {
        ...state,
        form: {
          ...state.form,
          campoFormularios: state.form.campoFormularios.map(field =>
            field.id === action.payload.id ? { ...action.payload } : field
          ),
        },
      };
    case ADD_FORM_FIELD:
      if (!state.form) return state;
      return {
        ...state,
        form: {
          ...state.form,
          campoFormularios: [...(state.form.campoFormularios || []), action.payload],
        },
      };
    case DELETE_FORM_FIELD:
      if (!state.form || !state.form.campoFormularios) return state;
      return {
        ...state,
        form: {
          ...state.form,
          campoFormularios: state.form.campoFormularios.filter(field => field.id !== action.payload),
        },
      };
    case UPDATE_FORM_FIELD_OPTION:
      if (!state.form || !state.form.campoFormularios) return state;
      return {
        ...state,
        form: {
          ...state.form,
          campoFormularios: state.form.campoFormularios.map(field => ({
            ...field,
            opcionCampos: field.opcionCampos?.map(option =>
              option.id === action.payload.id ? { ...action.payload } : option
            ),
          })),
        },
      };
    case ADD_FORM_FIELD_OPTION:
      if (!state.form || !state.form.campoFormularios) return state;
      return {
        ...state,
        form: {
          ...state.form,
          campoFormularios: state.form.campoFormularios.map(field =>
            field.id === action.payload.campoFormularioId
              ? {
                  ...field,
                  opcionCampos: [...(field.opcionCampos || []), { ...action.payload }],
                }
              : field
          ),
        },
      };
    case DELETE_FORM_FIELD_OPTION:
      if (!state.form || !state.form.campoFormularios) return state;
      return {
        ...state,
        form: {
          ...state.form,
          campoFormularios: state.form.campoFormularios.map(field => ({
            ...field,
            opcionCampos: field.opcionCampos?.filter(option => option.id !== action.payload),
          })),
        },
      };
    default:
      return state;
  }
};

export default formReducer;