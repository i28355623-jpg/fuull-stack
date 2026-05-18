import { useState, useEffect, useCallback } from 'react';
import './App.css';

const apiUrl = 'http://localhost:3000/users';
const statusUrl = 'http://localhost:3000/status';
const authUrl = 'http://localhost:3000/auth/login';

function App() {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  const [name, setName] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [backendStatus, setBackendStatus] = useState('Cargando...');

  const [clientes, setClientes] = useState([]);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [idClienteEditando, setIdClienteEditando] = useState(null);

  const cargarStatus = useCallback(async () => {
    try {
      const response = await fetch(statusUrl);
      if (!response.ok) {
        throw new Error('Error al obtener estado del backend');
      }
      const data = await response.json();
      setBackendStatus(`${data.api} / MongoDB ${data.database}`);
    } catch (error) {
      console.error('Error al obtener estado del backend:', error.message);
      setBackendStatus('No se pudo conectar al backend');
    }
  }, []);

  const cargarClientes = useCallback(async () => {
    try {
      const response = await fetch(apiUrl, {
        headers: getAuthHeaders()
      });
      if (!response.ok) {
        throw new Error('Error al cargar clientes desde el backend');
      }
      const data = await response.json();
      setClientes(data);
    } catch (error) {
      console.error('Error al cargar clientes:', error.message);
    }
  }, [authToken]);

  useEffect(() => {
    cargarStatus();
    if (isAuthenticated) {
      cargarClientes();
    }
  }, [isAuthenticated, cargarClientes, cargarStatus]);

  // INICIAR SESIÓN
  const loginAdmin = async () => {
    setAuthError('');
    try {
      const response = await fetch(authUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error en el inicio de sesión');
      }

      const token = await response.text();
      setAuthToken(token);
      setIsAuthenticated(true);
      setAuthMessage('');
      setLoginPassword('');
    } catch (error) {
      setAuthError(error.message);
      console.error('Error al iniciar sesión:', error.message);
    }
  };

  const registerAdmin = async () => {
    setAuthError('');
    setAuthMessage('');
    try {
      const response = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error en el registro');
      }

      setAuthMode('login');
      setAuthMessage('Registro exitoso. Ahora inicia sesión.');
      setLoginPassword('');
    } catch (error) {
      setAuthError(error.message);
      console.error('Error al registrar administrador:', error.message);
    }
  };

  const logoutAdmin = () => {
    setIsAuthenticated(false);
    setAuthToken(null);
    setLoginEmail('');
    setLoginPassword('');
    setClientes([]);
    setAuthMessage('');
  };

  const getAuthHeaders = () => {
    return authToken ? { Authorization: `Bearer ${authToken}` } : {};
  };

  // GUARDAR CLIENTE
  const guardarCliente = async () => {
    if (
      name.trim() === '' ||
      lastname.trim() === '' ||
      email.trim() === '' ||
      phone.trim() === ''
    ) {
      alert('Completa todos los campos');
      return;
    }

    if (!/^\d{9}$/.test(phone)) {
      alert('El teléfono debe tener exactamente 9 números');
      return;
    }

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          name,
          lastname,
          email,
          phone
        })
      });

      if (!response.ok) {
        throw new Error('Error al guardar cliente en el backend');
      }

      await cargarClientes();
      limpiarFormulario();
    } catch (error) {
      console.error('Error al guardar cliente:', error.message);
    }
  };

  // ELIMINAR CLIENTE
  const eliminarCliente = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de eliminar este cliente?'
    );

    if (!confirmar) return;

    try {
      const response = await fetch(`${apiUrl}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('Error al eliminar cliente en el backend');
      }

      await cargarClientes();

      if (id === idClienteEditando) {
        cancelarEdicion();
      }
    } catch (error) {
      console.error('Error al eliminar cliente:', error.message);
    }
  };

  // EDITAR CLIENTE
  const editarCliente = (cliente) => {
    setName(cliente.name);
    setLastname(cliente.lastname);
    setEmail(cliente.email);
    setPhone(cliente.phone);

    setModoEdicion(true);
    setIdClienteEditando(cliente._id);
  };

  // ACTUALIZAR CLIENTE
  const actualizarCliente = async () => {
    if (
      name.trim() === '' ||
      lastname.trim() === '' ||
      email.trim() === '' ||
      phone.trim() === ''
    ) {
      alert('Completa todos los campos');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/${idClienteEditando}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          name,
          lastname,
          email,
          phone
        })
      });

      if (!response.ok) {
        throw new Error('Error al actualizar cliente en el backend');
      }

      await cargarClientes();
      limpiarFormulario();
      setModoEdicion(false);
      setIdClienteEditando(null);
    } catch (error) {
      console.error('Error al actualizar cliente:', error.message);
    }
  };

  // CANCELAR EDICIÓN
  const cancelarEdicion = () => {
    limpiarFormulario();
    setModoEdicion(false);
    setIdClienteEditando(null);
  };

  // LIMPIAR FORMULARIO
  const limpiarFormulario = () => {
    setName('');
    setLastname('');
    setEmail('');
    setPhone('');
  };

  return (
    <div className="contenedor">
      <h1>Sistema de Clientes</h1>

      <p>CRUD con React y Node/MongoDB</p>
      <p className="status">Estado: {backendStatus}</p>

      {!isAuthenticated ? (
        <div className="login-card">
          <div className="auth-tabs">
            <button
              className={authMode === 'login' ? 'active' : ''}
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
                setAuthMessage('');
              }}
            >
              Iniciar sesión
            </button>
            <button
              className={authMode === 'register' ? 'active' : ''}
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
                setAuthMessage('');
              }}
            >
              Registrar admin
            </button>
          </div>

          <h2>{authMode === 'login' ? 'Bienvenido' : 'Registrar administrador'}</h2>
          <p>
            {authMode === 'login'
              ? 'Usa tu usuario administrador para ver los clientes.'
              : 'Crea un administrador para iniciar sesión en la aplicación.'}
          </p>

          <input
            type="email"
            placeholder="Correo electrónico"
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
          />

          {authError && (
            <p className="auth-error">{authError}</p>
          )}

          {authMessage && (
            <p className="auth-message">{authMessage}</p>
          )}

          <button
            className="login-button"
            onClick={authMode === 'login' ? loginAdmin : registerAdmin}
          >
            {authMode === 'login' ? 'Iniciar sesión' : 'Registrar'}
          </button>

          <p className="login-note">
            Se conectará con el backend Node usando la ruta
            <code>{authMode === 'login' ? '/auth/login' : '/auth/register'}</code>.
          </p>
        </div>
      ) : (
        <>
          <div className="top-bar">
            <p className="welcome-text">Sesión iniciada</p>
            <button className="logout-button" onClick={logoutAdmin}>
              Cerrar sesión
            </button>
          </div>

          <div className="formulario">
            <h2>
              {modoEdicion
                ? 'Editar Cliente'
                : 'Registrar Cliente'}
            </h2>

            <input
              type="text"
              placeholder="Nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              type="text"
              placeholder="Apellidos"
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
            />

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="text"
              placeholder="Teléfono"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            {modoEdicion ? (
              <div className="grupo-botones">
                <button onClick={actualizarCliente}>
                  Actualizar
                </button>

                <button
                  className="boton-cancelar"
                  onClick={cancelarEdicion}
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button onClick={guardarCliente}>
                Guardar Cliente
              </button>
            )}
          </div>

          <div>
            <h2>Lista de Clientes</h2>

            {clientes.length === 0 ? (
              <p>No hay clientes registrados</p>
            ) : (
              clientes.map((cliente) => (
                <div
                  className="card-paciente"
                  key={cliente._id}
                >
                  <p>
                    <strong>Nombre:</strong>{' '}
                    {cliente.name}
                  </p>

                  <p>
                    <strong>Apellidos:</strong>{' '}
                    {cliente.lastname}
                  </p>

                  <p>
                    <strong>Email:</strong>{' '}
                    {cliente.email}
                  </p>

                  <p>
                    <strong>Teléfono:</strong>{' '}
                    {cliente.phone}
                  </p>

                  <div className="grupo-botones">
                    <button
                      className="boton-eliminar"
                      onClick={() => eliminarCliente(cliente._id)}
                    >
                      Eliminar
                    </button>

                    <button onClick={() => editarCliente(cliente)}>
                      Editar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default App;