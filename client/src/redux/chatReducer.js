import {
  LOAD_MESSAGES_START,
  LOAD_MESSAGES_SUCCESS,
  LOAD_MESSAGES_FAIL,
  ADD_MESSAGE,
  EDIT_MESSAGE,
  DELETE_MESSAGE
} from './chatActions';

const initialState = {
  messages: [],
  loading: false,
  error: null
};

export default function(state = initialState, action) {
  const { type, payload } = action;

  switch (type) {
    case LOAD_MESSAGES_START:
      return {
        ...state,
        loading: true,
        error: null
      };
    case LOAD_MESSAGES_SUCCESS:
      return {
        ...state,
        loading: false,
        messages: payload
      };
    case LOAD_MESSAGES_FAIL:
      return {
        ...state,
        loading: false,
        error: payload
      };
    case ADD_MESSAGE:
      return {
        ...state,
        messages: [...state.messages, payload]
      };
    case EDIT_MESSAGE:
      return {
        ...state,
        messages: state.messages.map(message =>
          message._id === payload.messageId
            ? {...message, content: payload.newContent, edited: true}
            : message
        )
      };
    case DELETE_MESSAGE:
      return {
        ...state,
        messages: state.messages.map(message =>
          message._id === payload
            ? {...message, deleted: true}
            : message
        )
      };
    default:
      return state;
  }
}