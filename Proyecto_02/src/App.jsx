import { useState, useEffect } from 'react';
import { supabase } from './services/supabase';
import './App.css';

function App() {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');

  const [clientes, setClientes] = useState([]);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [idClienteEditando, setIdClienteEditando] = useState(null);

  useEffect(() => {
    cargarClientes();
  }, []);

  // CARGAR CLIENTES
  const cargarClientes = async () => {
    try {
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;

      setClientes(data);
    } catch (error) {
      console.error('Error al cargar clientes:', error.message);
    }
  };

  // GUARDAR CLIENTE
  const guardarCliente = async () => {
    if (
    nombre.trim() === '' ||
    apellido.trim() === '' ||
    email.trim() === '' ||
    telefono.trim() === ''
  ) {
    alert('Completa todos los campos');
  return;
}

if (!/^\d{9}$/.test(telefono)) {
  alert('El teléfono debe tener exactamente 9 números');
  return;
}

    try {
      const { error } = await supabase
        .from('clientes')
        .insert([
          {
            nombre: nombre,
            apellidos: apellido,
            email: email,
            telefono: telefono,
          },
        ]);

      if (error) throw error;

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
      const { error } = await supabase
        .from('clientes')
        .delete()
        .eq('id', id);

      if (error) throw error;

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
    setNombre(cliente.nombre);
    setApellido(cliente.apellidos);
    setEmail(cliente.email);
    setTelefono(cliente.telefono);

    setModoEdicion(true);
    setIdClienteEditando(cliente.id);
  };

  // ACTUALIZAR CLIENTE
  const actualizarCliente = async () => {
    if (
      nombre.trim() === '' ||
      apellido.trim() === '' ||
      email.trim() === '' ||
      telefono.trim() === ''
    ) {
      alert('Completa todos los campos');
      return;
    }

    try {
      const { error } = await supabase
        .from('clientes')
        .update({
          nombre: nombre,
          apellidos: apellido,
          email: email,
          telefono: telefono,
        })
        .eq('id', idClienteEditando);

      if (error) throw error;

      await cargarClientes();

      limpiarFormulario();
      setModoEdicion(false);
      setIdClienteEditando(null);
    } catch (error) {
      console.error(
        'Error al actualizar cliente:',
        error.message
      );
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
    setNombre('');
    setApellido('');
    setEmail('');
    setTelefono('');
  };

  return (
    <div className="contenedor">
      <h1>Sistema de Clientes</h1>

      <p>CRUD con React y Supabase</p>

      <div className="formulario">
        <h2>
          {modoEdicion
            ? 'Editar Cliente'
            : 'Registrar Cliente'}
        </h2>

        <input
          type="text"
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <input
          type="text"
          placeholder="Apellidos"
          value={apellido}
          onChange={(e) => setApellido(e.target.value)}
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
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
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
              key={cliente.id}
            >
              <p>
                <strong>Nombre:</strong>{' '}
                {cliente.nombre}
              </p>

              <p>
                <strong>Apellidos:</strong>{' '}
                {cliente.apellidos}
              </p>

              <p>
                <strong>Email:</strong>{' '}
                {cliente.email}
              </p>

              <p>
                <strong>Teléfono:</strong>{' '}
                {cliente.telefono}
              </p>

              <div className="grupo-botones">
                <button
                  className="boton-eliminar"
                  onClick={() =>
                    eliminarCliente(cliente.id)
                  }
                >
                  Eliminar
                </button>

                <button
                  onClick={() =>
                    editarCliente(cliente)
                  }
                >
                  Editar
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;