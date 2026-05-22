export const LOAD_MESSAGES_START = 'LOAD_MESSAGES_START';
export const LOAD_MESSAGES_SUCCESS = 'LOAD_MESSAGES_SUCCESS';
export const LOAD_MESSAGES_FAIL = 'LOAD_MESSAGES_FAIL';
export const ADD_MESSAGE = 'ADD_MESSAGE';
export const EDIT_MESSAGE = 'EDIT_MESSAGE';
export const DELETE_MESSAGE = 'DELETE_MESSAGE';

export const loadMessages = (chatId) => async (dispatch) => {
  dispatch({ type: LOAD_MESSAGES_START });
  try {
    const res = await fetch(`http://localhost:5000/messages/${chatId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const data = await res.json();
    if (res.ok) {
      dispatch({ type: LOAD_MESSAGES_SUCCESS, payload: data });
    } else {
      dispatch({ type: LOAD_MESSAGES_FAIL, payload: data.message });
    }
  } catch (err) {
    dispatch({ type: LOAD_MESSAGES_FAIL, payload: err.message });
  }
};

// We'll also export the other actions for use in the reducer
// But note: in ChatWindow we are dispatching { type: 'ADD_MESSAGE', ... } directly.
// We can also create action creators for these if we want, but for simplicity we'll leave them as plain objects in the component.
// Alternatively, we can create action creators and use them. Let's do that for consistency.

export const addMessage = (message) => ({
  type: ADD_MESSAGE,
  payload: message
});

export const editMessage = (messageId, newContent) => ({
  type: EDIT_MESSAGE,
  payload: { messageId, newContent }
});

export const deleteMessage = (messageId) => ({
  type: DELETE_MESSAGE,
  payload: messageId
});