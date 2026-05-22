export const LOGIN_SUCCESS = 'LOGIN_SUCCESS';
export const LOGIN_FAIL = 'LOGIN_FAIL';
export const LOGOUT = 'LOGOUT';
export const REGISTER_SUCCESS = 'REGISTER_SUCCESS';
export const REGISTER_FAIL = 'REGISTER_FAIL';
export const LOAD_USER = 'LOAD_USER';

export const login = (username, password) => async (dispatch) => {
  try {
    const res = await fetch('http://localhost:5000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok) {
      dispatch({ type: LOGIN_SUCCESS, payload: data });
      localStorage.setItem('token', data.token);
    } else {
      dispatch({ type: LOGIN_FAIL, payload: data.message });
    }
  } catch (err) {
    dispatch({ type: LOGIN_FAIL, payload: err.message });
  }
};

export const register = (username, password) => async (dispatch) => {
  try {
    const res = await fetch('http://localhost:5000/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok) {
      dispatch({ type: REGISTER_SUCCESS, payload: data });
      localStorage.setItem('token', data.token);
    } else {
      dispatch({ type: REGISTER_FAIL, payload: data.message });
    }
  } catch (err) {
    dispatch({ type: REGISTER_FAIL, payload: err.message });
  }
};

export const loadUser = () => async (dispatch) => {
  const token = localStorage.getItem('token');
  if (token) {
    try {
      const res = await fetch('http://localhost:5000/users', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        dispatch({ type: LOAD_USER, payload: data });
      }
    } catch (err) {
      // Handle error
    }
  }
};

export const logout = () => (dispatch) => {
  localStorage.removeItem('token');
  dispatch({ type: LOGOUT });
};