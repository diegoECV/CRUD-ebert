document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('clienteForm');
    const apiUrl = '/api/clientes';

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

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(form));
            fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            .then(res => res.json())
            .then(resp => {
                if (resp.error) {
                    showMessage('Error: ' + resp.error, 'error');
                } else {
                    showMessage('Cliente agregado correctamente');
                    form.reset();
                }
            })
            .catch(() => showMessage('Error al agregar cliente', 'error'));
        });
    }
});
