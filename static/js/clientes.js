document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('clientesTableBody');
    const apiUrl = '/api/clientes';
    let selectedId = null;
    let clientesData = [];

    // Botones de acciones
    const btnActualizar = document.getElementById('btnActualizar');
    const btnEditar = document.getElementById('btnEditar');
    const btnEliminar = document.getElementById('btnEliminar');

    // Mensaje de feedback
    function showMessage(msg, type = 'success') {
        let msgDiv = document.getElementById('msgFeedback');
        if (!msgDiv) {
            msgDiv = document.createElement('div');
            msgDiv.id = 'msgFeedback';
            msgDiv.className = 'fixed top-4 right-4 z-50 px-4 py-2 rounded shadow text-white';
            document.body.appendChild(msgDiv);
        }
        msgDiv.textContent = msg;
        msgDiv.className = `fixed top-4 right-4 z-50 px-4 py-2 rounded shadow text-white ${type === 'success' ? 'bg-green-500' : 'bg-red-500'}`;
        setTimeout(() => { msgDiv.remove(); }, 2500);
    }

    // Cargar clientes al iniciar
    function cargarClientes() {
        fetch(apiUrl)
            .then(res => res.json())
            .then(clientes => {
                clientesData = Array.isArray(clientes) ? clientes : [];
                renderTable(clientesData);
            })
            .catch(() => showMessage('Error al cargar los clientes', 'error'));
    }
    cargarClientes();

    // Renderizar tabla con selección
    function renderTable(clientes) {
        tableBody.innerHTML = '';
        if (!Array.isArray(clientes)) return;
        clientes.forEach(cliente => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-gray-50 cursor-pointer transition-all duration-300 opacity-0';
            if (cliente.id === selectedId) {
                tr.classList.add('bg-blue-100');
            }
            tr.innerHTML = `
                <td class="px-3 py-2 border align-middle">${cliente.dni_ruc}</td>
                <td class="px-3 py-2 border align-middle">${cliente.nombre}</td>
                <td class="px-3 py-2 border align-middle">${cliente.telefono}</td>
                <td class="px-3 py-2 border align-middle">${cliente.correo}</td>
                <td class="px-3 py-2 border align-middle">${cliente.direccion}</td>
                <td class="px-3 py-2 border align-middle">${cliente.estado}</td>
            `;
            tr.onclick = () => {
                selectedId = cliente.id;
                btnActualizar.disabled = false;
                btnEditar.disabled = false;
                btnEliminar.disabled = false;
                renderTable(clientesData);
            };
            tableBody.appendChild(tr);
            // Animación de aparición
            setTimeout(() => {
                tr.style.opacity = 1;
            }, 50);
        });
    }

    // Eliminar registro seleccionado
    btnEliminar && btnEliminar.addEventListener('click', () => {
        if (selectedId) {
            fetch(`${apiUrl}/${selectedId}`, { method: 'DELETE' })
                .then(res => res.json())
                .then(resp => {
                    showMessage('Cliente eliminado correctamente');
                    cargarClientes();
                    selectedId = null;
                    btnActualizar.disabled = true;
                    btnEditar.disabled = true;
                    btnEliminar.disabled = true;
                })
                .catch(() => showMessage('Error al eliminar', 'error'));
        }
    });

    // Editar registro seleccionado (todos los campos)
    btnEditar && btnEditar.addEventListener('click', () => {
        if (selectedId) {
            const cliente = clientesData.find(c => c.id === selectedId);
            if (cliente) {
                // Crear modal simple
                let modal = document.getElementById('editModal');
                if (!modal) {
                    modal = document.createElement('div');
                    modal.id = 'editModal';
                    modal.className = 'fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50';
                    modal.innerHTML = `
                        <div class="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                            <h2 class="text-xl font-bold mb-4 text-blue-600">Editar Cliente</h2>
                            <form id="editForm" class="space-y-3">
                                <input name="dni_ruc" type="text" class="w-full p-2 border rounded" placeholder="DNI/RUC" required>
                                <input name="nombre" type="text" class="w-full p-2 border rounded" placeholder="Nombre y Apellidos" required>
                                <input name="telefono" type="text" class="w-full p-2 border rounded" placeholder="Teléfono" required>
                                <input name="correo" type="email" class="w-full p-2 border rounded" placeholder="Correo" required>
                                <input name="direccion" type="text" class="w-full p-2 border rounded" placeholder="Dirección" required>
                                <select name="estado" class="w-full p-2 border rounded" required>
                                    <option value="Activo">Activo</option>
                                    <option value="Inactivo">Inactivo</option>
                                </select>
                                <div class="flex gap-2 justify-end pt-2">
                                    <button type="submit" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Guardar</button>
                                    <button type="button" id="cancelEdit" class="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500">Cancelar</button>
                                </div>
                            </form>
                        </div>
                    `;
                    document.body.appendChild(modal);
                }
                // Rellenar datos
                const editForm = modal.querySelector('#editForm');
                editForm.dni_ruc.value = cliente.dni_ruc;
                editForm.nombre.value = cliente.nombre;
                editForm.telefono.value = cliente.telefono;
                editForm.correo.value = cliente.correo;
                editForm.direccion.value = cliente.direccion;
                editForm.estado.value = cliente.estado;

                // Mostrar modal
                modal.style.display = 'flex';

                // Cancelar
                modal.querySelector('#cancelEdit').onclick = () => {
                    modal.style.display = 'none';
                };

                // Guardar cambios
                editForm.onsubmit = function(e) {
                    e.preventDefault();
                    const data = Object.fromEntries(new FormData(editForm));
                    fetch(`${apiUrl}/${selectedId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    })
                    .then(res => res.json())
                    .then(resp => {
                        showMessage('Cliente editado correctamente');
                        cargarClientes();
                        modal.style.display = 'none';
                    })
                    .catch(() => showMessage('Error al editar', 'error'));
                };
            }
        }
    });

    // Actualizar registro seleccionado
    btnActualizar && btnActualizar.addEventListener('click', () => {
        if (selectedId) {
            const cliente = clientesData.find(c => c.id === selectedId);
            if (cliente) {
                // Ejemplo: actualizar estado
                const nuevoEstado = prompt('Actualizar estado (Activo/Inactivo):', cliente.estado);
                if (nuevoEstado !== null && nuevoEstado.trim() !== '') {
                    fetch(`${apiUrl}/${selectedId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...cliente, estado: nuevoEstado })
                    })
                    .then(res => res.json())
                    .then(resp => {
                        showMessage('Cliente actualizado correctamente');
                        cargarClientes();
                    })
                    .catch(() => showMessage('Error al actualizar', 'error'));
                }
            }
        }
    });
});
