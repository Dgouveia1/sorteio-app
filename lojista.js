document.addEventListener('DOMContentLoaded', () => {

    // ======================================================
    // DATABASE SIMULATION (localStorage)
    // ======================================================
    const db = {
        get: (key) => JSON.parse(localStorage.getItem(key)) || [],
        set: (key, data) => localStorage.setItem(key, JSON.stringify(data)),
    };
    
    // Simulate a logged-in lojista. In a real app, this would come from a server session.
    const currentLojista = { id: 1, nomeLoja: 'Arezzo', usuario: 'arezzo' };

    // ======================================================
    // LOJISTA PANEL LOGIC
    // ======================================================
    const generateNumberForm = document.getElementById('generate-number-form');

    function renderLojistaPanel() {
        document.getElementById('lojista-welcome').innerText = `Loja: ${currentLojista.nomeLoja}`;
        
        const historyList = document.getElementById('lojista-history-list');
        historyList.innerHTML = '';
        
        // In a real app, we would filter by currentLojista.id
        // For this simulation, we show all purchases for simplicity.
        const allCompras = db.get('compras'); 
        
        if(allCompras.length > 0) {
             allCompras.slice().reverse().forEach(compra => {
                const li = document.createElement('li');
                li.innerHTML = `Cliente CPF: ${compra.cpfCliente} | Valor: R$${compra.valor.toFixed(2)} | Números: ${compra.numerosGerados.length}`;
                historyList.appendChild(li);
            });
        } else {
             historyList.innerHTML = '<li>Nenhuma geração registrada ainda.</li>';
        }
    }
    
    generateNumberForm.addEventListener('submit', e => {
        e.preventDefault();
        const cpf = document.getElementById('cliente-cpf').value;
        const valor = parseFloat(document.getElementById('compra-valor').value);
        
        const clientes = db.get('clientes');
        const clienteIndex = clientes.findIndex(c => c.cpf === cpf);
        
        if (clienteIndex === -1) {
            showAlert('Erro', 'CPF do cliente não encontrado. O cliente precisa se cadastrar no portal do cliente primeiro.');
            return;
        }

        const numeroDeTickets = Math.floor(valor / 100);
        if (numeroDeTickets > 0) {
            let novosNumeros = Array.from({ length: numeroDeTickets }, () => `PSH2025-${Math.random().toString(36).substr(2, 5).toUpperCase()}`);
            
            clientes[clienteIndex].numerosSorte.push(...novosNumeros);
            db.set('clientes', clientes);

            const compras = db.get('compras');
            compras.push({
                cpfCliente: cpf,
                idLoja: currentLojista.id,
                nomeLoja: currentLojista.nomeLoja,
                valor: valor,
                numerosGerados: novosNumeros,
                data: new Date().toISOString()
            });
            db.set('compras', compras);

            showAlert('🎉 Sucesso!', `${numeroDeTickets} número(s) da sorte gerados para o CPF ${cpf}.`);
            generateNumberForm.reset();
            renderLojistaPanel();
        } else {
            showAlert('Aviso', 'Valor insuficiente para gerar números da sorte (mínimo R$100).');
        }
    });

    // ======================================================
    // CUSTOM ALERT & SNOW
    // ======================================================
    const customAlert = document.getElementById('custom-alert');
    let alertCallback = null;
    
    function showAlert(title, message, callback) {
        document.getElementById('alert-title').innerText = title;
        document.getElementById('alert-message').innerText = message;
        alertCallback = callback;
        customAlert.style.display = 'block';
    }

    document.getElementById('alert-ok-btn').addEventListener('click', () => {
        customAlert.style.display = 'none';
        if (typeof alertCallback === 'function') alertCallback();
        alertCallback = null;
    });

    function createSnow() {
        const snowContainer = document.getElementById('snow-container');
        if(!snowContainer) return;
        for (let i = 0; i < 50; i++) {
            const snow = document.createElement('div');
            snow.className = 'snow';
            snow.style.width = snow.style.height = `${Math.random() * 3 + 1}px`;
            snow.style.left = `${Math.random() * 100}vw`;
            snow.style.animationDuration = `${Math.random() * 5 + 5}s`;
            snow.style.animationDelay = `${Math.random() * 5}s`;
            snowContainer.appendChild(snow);
        }
    }

    // ======================================================
    // INITIALIZATION
    // ======================================================
    createSnow();
    renderLojistaPanel();
});
