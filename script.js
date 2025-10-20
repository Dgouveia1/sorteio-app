document.addEventListener('DOMContentLoaded', () => {

    // ======================================================
    // STATE & DATABASE SIMULATION (localStorage)
    // ======================================================
    let state = {
        currentUser: null, // { type: 'cliente'|'lojista'|'admin', data: { ... } }
        currentPage: 'login-page',
    };

    const db = {
        // Fetch data from localStorage or return empty array
        get: (key) => JSON.parse(localStorage.getItem(key)) || [],
        // Save data to localStorage
        set: (key, data) => localStorage.setItem(key, JSON.stringify(data)),
    };

    // Initialize mock data if localStorage is empty
    function initializeData() {
        if (!localStorage.getItem('lojistas')) {
            const mockLojistas = [
                { id: 1, nomeLoja: 'Arezzo', responsavel: 'Carlos Silva', usuario: 'arezzo', senha: '123', geracoes: [] },
                { id: 2, nomeLoja: 'C&A', responsavel: 'Maria Oliveira', usuario: 'cea', senha: '123', geracoes: [] },
                { id: 3, nomeLoja: 'Renner', responsavel: 'João Souza', usuario: 'renner', senha: '123', geracoes: [] },
            ];
            db.set('lojistas', mockLojistas);
        }
        if (!localStorage.getItem('clientes')) {
            const mockClientes = [
                { nome: 'Ana Paula', cpf: '111.111.111-11', telefone: '11988887777', email: 'ana@email.com', numerosSorte: [] },
                { nome: 'Bruno Costa', cpf: '222.222.222-22', telefone: '11999998888', email: 'bruno@email.com', numerosSorte: [] },
            ];
            db.set('clientes', mockClientes);
        }
         if (!localStorage.getItem('compras')) {
            db.set('compras', []);
        }
    }


    // ======================================================
    // UI RENDERING & NAVIGATION
    // ======================================================
    const pages = document.querySelectorAll('.page');

    function showPage(pageId) {
        pages.forEach(page => {
            page.classList.remove('active');
        });
        const activePage = document.getElementById(pageId);
        if (activePage) {
            activePage.classList.add('active');
            state.currentPage = pageId;
            // Trigger render functions for the active page
            renderPageContent(pageId);
        }
    }

    function renderPageContent(pageId) {
        switch (pageId) {
            case 'cliente-panel':
                renderClientePanel();
                break;
            case 'lojista-panel':
                renderLojistaPanel();
                break;
            case 'admin-panel':
                renderAdminPanel();
                break;
        }
    }
    
    // Snow effect for aesthetic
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
    // LOGIN & LOGOUT LOGIC
    // ======================================================
    const profileButtons = document.querySelectorAll('.profile-btn');
    const loginFormContainer = document.getElementById('login-form-container');
    const profileSelectionDiv = document.getElementById('profile-selection');

    profileButtons.forEach(button => {
        button.addEventListener('click', () => {
            const profile = button.dataset.profile;
            showLoginForm(profile);
        });
    });

    function showLoginForm(profile) {
        let formHTML = `
            <button id="back-to-profiles" class="back-btn"><i class="fa-solid fa-arrow-left"></i> Voltar</button>
            <h3>Login de ${profile.charAt(0).toUpperCase() + profile.slice(1)}</h3>
            <form id="login-form" data-profile="${profile}">
        `;
        
        if (profile === 'cliente') {
            formHTML += `
                <div class="input-group">
                    <label for="cpf">CPF</label>
                    <input type="text" id="cpf" placeholder="000.000.000-00" required>
                </div>
            `;
        } else { // Admin or Lojista
            formHTML += `
                <div class="input-group">
                    <label for="username">Usuário</label>
                    <input type="text" id="username" required>
                </div>
                <div class="input-group">
                    <label for="password">Senha</label>
                    <input type="password" id="password" required>
                </div>
            `;
        }
        
        formHTML += `
                <button type="submit" class="submit-btn">Entrar</button>
            </form>
        `;
        
        if (profile === 'cliente') {
            formHTML += `<p>Não tem cadastro? <a href="#" id="show-register-form">Cadastre-se aqui</a></p>`;
        }
        
        loginFormContainer.innerHTML = formHTML;
        profileSelectionDiv.style.display = 'none';
        
        // Add event listeners for the new form
        document.getElementById('login-form').addEventListener('submit', handleLogin);
        document.getElementById('back-to-profiles').addEventListener('click', backToProfiles);
        
        if (document.getElementById('show-register-form')) {
            document.getElementById('show-register-form').addEventListener('click', showRegisterForm);
        }
    }

    function backToProfiles() {
        loginFormContainer.innerHTML = '';
        profileSelectionDiv.style.display = 'block';
    }

    function showRegisterForm(e) {
        e.preventDefault();
        const formHTML = `
            <button id="back-to-profiles" class="back-btn"><i class="fa-solid fa-arrow-left"></i> Voltar</button>
            <h3>Cadastro de Cliente</h3>
            <form id="register-form">
                <div class="input-group"><label for="reg-nome">Nome Completo</label><input type="text" id="reg-nome" required></div>
                <div class="input-group"><label for="reg-cpf">CPF</label><input type="text" id="reg-cpf" placeholder="000.000.000-00" required></div>
                <div class="input-group"><label for="reg-tel">Telefone</label><input type="tel" id="reg-tel" required></div>
                <div class="input-group"><label for="reg-email">E-mail</label><input type="email" id="reg-email" required></div>
                <button type="submit" class="submit-btn">Cadastrar</button>
            </form>
            <p>Já tem uma conta? <a href="#" id="back-to-login">Faça o login</a></p>
        `;
        loginFormContainer.innerHTML = formHTML;
        
        document.getElementById('register-form').addEventListener('submit', handleRegister);
        document.getElementById('back-to-profiles').addEventListener('click', backToProfiles);
        document.getElementById('back-to-login').addEventListener('click', (e) => {
            e.preventDefault();
            showLoginForm('cliente');
        });
    }

    function handleLogin(e) {
        e.preventDefault();
        const profile = e.target.dataset.profile;
        
        if (profile === 'admin') {
            const user = document.getElementById('username').value;
            const pass = document.getElementById('password').value;
            if (user === 'admin' && pass === 'admin') {
                state.currentUser = { type: 'admin', data: { username: 'admin' } };
                showPage('admin-panel');
            } else {
                showAlert('Erro', 'Usuário ou senha inválidos.');
            }
        } else if (profile === 'lojista') {
             const user = document.getElementById('username').value;
             const pass = document.getElementById('password').value;
             // In a real app, 'lojista'/'lojista' would not be hardcoded
             const lojistas = db.get('lojistas');
             const foundLojista = lojistas.find(l => l.usuario === user && l.senha === pass);
             if (foundLojista || (user === 'lojista' && pass === 'lojista')) {
                 const lojistaData = foundLojista || { id: 0, nomeLoja: "Lojista Padrão", usuario: 'lojista'};
                 state.currentUser = { type: 'lojista', data: lojistaData };
                 showPage('lojista-panel');
             } else {
                 showAlert('Erro', 'Usuário ou senha de lojista inválidos.');
             }
        } else if (profile === 'cliente') {
            const cpf = document.getElementById('cpf').value;
            const clientes = db.get('clientes');
            const cliente = clientes.find(c => c.cpf === cpf);
            if (cliente) {
                state.currentUser = { type: 'cliente', data: cliente };
                localStorage.setItem('cachedCPF', cpf); // Cache login
                showPage('cliente-panel');
            } else {
                showAlert('Erro', 'CPF não encontrado. Por favor, cadastre-se.');
            }
        }
    }

    function handleRegister(e) {
        e.preventDefault();
        const newCliente = {
            nome: document.getElementById('reg-nome').value,
            cpf: document.getElementById('reg-cpf').value,
            telefone: document.getElementById('reg-tel').value,
            email: document.getElementById('reg-email').value,
            numerosSorte: []
        };

        const clientes = db.get('clientes');
        if (clientes.some(c => c.cpf === newCliente.cpf)) {
            showAlert('Erro', 'Este CPF já está cadastrado.');
            return;
        }

        clientes.push(newCliente);
        db.set('clientes', clientes);
        showAlert('Sucesso', 'Cadastro realizado! Agora você pode fazer o login.', () => {
            showLoginForm('cliente');
        });
    }

    function handleLogout() {
        state.currentUser = null;
        localStorage.removeItem('cachedCPF');
        backToProfiles();
        showPage('login-page');
    }

    // ======================================================
    // CLIENTE PANEL LOGIC
    // ======================================================
    const scanQrBtn = document.getElementById('scan-qr-btn');
    const qrFileInput = document.getElementById('qr-file-input');
    const manualRegisterForm = document.getElementById('manual-register-form');

    function renderClientePanel() {
        if (!state.currentUser || state.currentUser.type !== 'cliente') return;
        
        // Refresh user data from db
        const clientes = db.get('clientes');
        const currentUserData = clientes.find(c => c.cpf === state.currentUser.data.cpf);
        if(!currentUserData) {
            handleLogout();
            return;
        }
        state.currentUser.data = currentUserData;


        document.getElementById('cliente-welcome').innerText = `Olá, ${state.currentUser.data.nome.split(' ')[0]}!`;
        
        const compras = db.get('compras').filter(c => c.cpfCliente === state.currentUser.data.cpf);
        document.getElementById('compras-registradas').innerText = compras.length;
        document.getElementById('numeros-recebidos').innerText = state.currentUser.data.numerosSorte.length;

        const listElement = document.getElementById('lucky-numbers-list');
        listElement.innerHTML = ''; // Clear list
        if (state.currentUser.data.numerosSorte.length > 0) {
            state.currentUser.data.numerosSorte.forEach(num => {
                const li = document.createElement('li');
                li.innerHTML = `<i class="fa-solid fa-gift"></i> ${num}`;
                listElement.appendChild(li);
            });
        } else {
            listElement.innerHTML = '<li>Você ainda não possui números da sorte. Cadastre suas compras!</li>';
        }
    }

    scanQrBtn.addEventListener('click', () => qrFileInput.click());

    qrFileInput.addEventListener('change', () => {
        // This is a simulation. We don't actually read the QR code.
        showAlert('QR Code "Lido"', 'Simulando leitura de QR Code...');
        
        // Generate fake data and populate the manual form
        const fakeCNPJs = ['11.222.333/0001-44', '44.555.666/0001-77'];
        document.getElementById('manual-cnpj').value = fakeCNPJs[Math.floor(Math.random() * fakeCNPJs.length)];
        document.getElementById('manual-nf').value = Math.floor(100000 + Math.random() * 900000);
        document.getElementById('manual-valor').value = (Math.random() * 500 + 50).toFixed(2);
        
        qrFileInput.value = ''; // Reset input
    });
    
    manualRegisterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!state.currentUser || state.currentUser.type !== 'cliente') return;

        const valor = parseFloat(document.getElementById('manual-valor').value);
        const cnpj = document.getElementById('manual-cnpj').value;
        const nf = document.getElementById('manual-nf').value;

        // Business rule: floor(value / 100)
        const numeroDeTickets = Math.floor(valor / 100);

        if (numeroDeTickets > 0) {
            let novosNumeros = [];
            for (let i = 0; i < numeroDeTickets; i++) {
                const novoNumero = `PSH2025-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
                novosNumeros.push(novoNumero);
            }

            // Update database
            const clientes = db.get('clientes');
            const clienteIndex = clientes.findIndex(c => c.cpf === state.currentUser.data.cpf);
            clientes[clienteIndex].numerosSorte.push(...novosNumeros);
            db.set('clientes', clientes);

            const compras = db.get('compras');
            compras.push({
                cpfCliente: state.currentUser.data.cpf,
                cnpjLoja: cnpj,
                numNota: nf,
                valor: valor,
                numerosGerados: novosNumeros,
                data: new Date().toISOString()
            });
            db.set('compras', compras);
            
            showAlert('🎉 Sucesso!', `Você gerou ${numeroDeTickets} número(s) da sorte: ${novosNumeros.join(', ')}`);
            manualRegisterForm.reset();
            renderClientePanel(); // Re-render the panel
        } else {
            showAlert('Aviso', 'O valor da compra não é suficiente para gerar um número da sorte (mínimo R$100.00).');
        }
    });

    // ======================================================
    // LOJISTA PANEL LOGIC
    // ======================================================
    const generateNumberForm = document.getElementById('generate-number-form');

    function renderLojistaPanel() {
        if (!state.currentUser || state.currentUser.type !== 'lojista') return;
        
        document.getElementById('lojista-welcome').innerText = `Loja: ${state.currentUser.data.nomeLoja}`;
        
        const historyList = document.getElementById('lojista-history-list');
        historyList.innerHTML = '';
        const allCompras = db.get('compras'); 
        // A simple simulation would be to just show all generations. A real app would filter by lojista ID.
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
            showAlert('Erro', 'CPF do cliente não encontrado. O cliente precisa se cadastrar primeiro.');
            return;
        }

        const numeroDeTickets = Math.floor(valor / 100);
        if (numeroDeTickets > 0) {
            let novosNumeros = [];
            for (let i = 0; i < numeroDeTickets; i++) {
                const novoNumero = `PSH2025-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
                novosNumeros.push(novoNumero);
            }
            
            clientes[clienteIndex].numerosSorte.push(...novosNumeros);
            db.set('clientes', clientes);

            const compras = db.get('compras');
            compras.push({
                cpfCliente: cpf,
                cnpjLoja: 'CNPJ do Lojista Logado', // Mocked
                valor: valor,
                numerosGerados: novosNumeros,
                data: new Date().toISOString()
            });
            db.set('compras', compras);

            showAlert('🎉 Sucesso!', `${numeroDeTickets} número(s) da sorte gerados para o CPF ${cpf}.`);
            generateNumberForm.reset();
            renderLojistaPanel();
        } else {
            showAlert('Aviso', 'Valor insuficiente para gerar números da sorte.');
        }
    });

    // ======================================================
    // ADMIN PANEL LOGIC
    // ======================================================
    const adminNavLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    const adminPages = document.querySelectorAll('.admin-page');
    let vendasChartInstance = null;
    
    adminNavLinks.forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            
            adminNavLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            const targetId = link.dataset.target;
            adminPages.forEach(p => p.classList.remove('active'));
            document.getElementById(targetId).classList.add('active');
            
            // Re-render content for the new admin page
            if(targetId === 'admin-inicio') renderAdminDashboard();
            if(targetId === 'admin-lojistas') renderAdminLojistas();
            if(targetId === 'admin-clientes') renderAdminClientes();
        });
    });

    function renderAdminPanel() {
        // Default to dashboard view
        document.querySelector('.nav-link[data-target="admin-inicio"]').click();
    }
    
    function renderAdminDashboard(){
        const compras = db.get('compras');
        const clientes = db.get('clientes');
        
        document.getElementById('admin-total-compras').innerText = compras.length;
        document.getElementById('admin-total-clientes').innerText = clientes.length;
        
        const totalNumeros = compras.reduce((acc, curr) => acc + curr.numerosGerados.length, 0);
        document.getElementById('admin-total-numeros').innerText = totalNumeros;
        
        // Render ranking
        const lojistaRankingList = document.getElementById('admin-ranking-lojistas');
        lojistaRankingList.innerHTML = '';
        const lojistas = db.get('lojistas');
        // Simple ranking based on number of associated purchases in our mock data
         const ranking = lojistas.map(lojista => ({
            name: lojista.nomeLoja,
            count: Math.floor(Math.random() * 50) // Mock count for demo
        })).sort((a, b) => b.count - a.count).slice(0, 5);

        ranking.forEach(item => {
            const li = document.createElement('li');
            li.innerText = `${item.name} (${item.count} vendas)`;
            lojistaRankingList.appendChild(li);
        });
        
        // Render Chart
        const ctx = document.getElementById('vendasChart').getContext('2d');
        if (vendasChartInstance) {
            vendasChartInstance.destroy();
        }
        
        vendasChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Dia 1', 'Dia 2', 'Dia 3', 'Dia 4', 'Dia 5', 'Dia 6', 'Dia 7'],
                datasets: [{
                    label: 'Vendas Registradas',
                    data: [12, 19, 3, 5, 2, 3, 15].map(v => v * Math.floor(Math.random()*3+1)), // Mock data
                    backgroundColor: 'rgba(6, 147, 227, 0.2)',
                    borderColor: 'rgba(6, 147, 227, 1)',
                    borderWidth: 2,
                    tension: 0.3
                }]
            },
            options: {
                scales: {
                    y: { beginAtZero: true }
                },
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    function renderAdminLojistas() {
        const tableBody = document.querySelector('#lojistas-table tbody');
        tableBody.innerHTML = '';
        const lojistas = db.get('lojistas');
        
        lojistas.forEach(lojista => {
            const row = tableBody.insertRow();
            row.innerHTML = `
                <td>${lojista.nomeLoja}</td>
                <td>${lojista.responsavel}</td>
                <td>${lojista.usuario}</td>
                <td class="action-buttons">
                    <button class="edit-btn" data-id="${lojista.id}"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button class="delete-btn" data-id="${lojista.id}"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
        });

        document.querySelectorAll('.edit-btn').forEach(b => b.addEventListener('click', handleEditLojista));
        document.querySelectorAll('.delete-btn').forEach(b => b.addEventListener('click', handleDeleteLojista));
    }

    function renderAdminClientes() {
        const tableBody = document.querySelector('#clientes-table tbody');
        tableBody.innerHTML = '';
        const clientes = db.get('clientes');

        clientes.forEach(cliente => {
            const row = tableBody.insertRow();
            row.innerHTML = `
                <td>${cliente.nome}</td>
                <td>${cliente.cpf}</td>
                <td>${cliente.email}</td>
                <td>${cliente.telefone}</td>
                <td>${cliente.numerosSorte.length}</td>
            `;
        });
    }

    // Admin Modal & CRUD for Lojistas
    const modal = document.getElementById('admin-modal');
    const modalForm = document.getElementById('modal-form');
    
    document.getElementById('add-lojista-btn').addEventListener('click', () => {
        modalForm.reset();
        document.getElementById('lojista-id').value = '';
        document.getElementById('modal-title').innerText = 'Adicionar Novo Lojista';
        modal.style.display = 'block';
    });
    
    function handleEditLojista(e) {
        const id = parseInt(e.currentTarget.dataset.id);
        const lojistas = db.get('lojistas');
        const lojista = lojistas.find(l => l.id === id);
        
        if (lojista) {
            document.getElementById('lojista-id').value = lojista.id;
            document.getElementById('lojista-nome').value = lojista.nomeLoja;
            document.getElementById('lojista-responsavel').value = lojista.responsavel;
            document.getElementById('lojista-usuario').value = lojista.usuario;
            document.getElementById('lojista-senha').value = lojista.senha;
            document.getElementById('modal-title').innerText = 'Editar Lojista';
            modal.style.display = 'block';
        }
    }
    
    function handleDeleteLojista(e) {
        const id = parseInt(e.currentTarget.dataset.id);
        if (confirm('Tem certeza que deseja excluir este lojista?')) {
            let lojistas = db.get('lojistas');
            lojistas = lojistas.filter(l => l.id !== id);
            db.set('lojistas', lojistas);
            renderAdminLojistas();
        }
    }

    modalForm.addEventListener('submit', e => {
        e.preventDefault();
        const id = document.getElementById('lojista-id').value;
        let lojistas = db.get('lojistas');
        
        const lojistaData = {
            nomeLoja: document.getElementById('lojista-nome').value,
            responsavel: document.getElementById('lojista-responsavel').value,
            usuario: document.getElementById('lojista-usuario').value,
            senha: document.getElementById('lojista-senha').value,
        };

        if (id) { // Editing existing
            const index = lojistas.findIndex(l => l.id === parseInt(id));
            lojistas[index] = { ...lojistas[index], ...lojistaData };
        } else { // Adding new
            lojistaData.id = Date.now(); // Simple unique ID
            lojistaData.geracoes = [];
            lojistas.push(lojistaData);
        }
        
        db.set('lojistas', lojistas);
        modal.style.display = 'none';
        renderAdminLojistas();
    });

    document.querySelector('.modal .close-btn').addEventListener('click', () => {
        modal.style.display = 'none';
    });


    // ======================================================
    // CUSTOM ALERT
    // ======================================================
    const customAlert = document.getElementById('custom-alert');
    const alertOkBtn = document.getElementById('alert-ok-btn');
    let alertCallback = null;
    
    function showAlert(title, message, callback) {
        document.getElementById('alert-title').innerText = title;
        document.getElementById('alert-message').innerText = message;
        alertCallback = callback;
        customAlert.style.display = 'block';
    }

    alertOkBtn.addEventListener('click', () => {
        customAlert.style.display = 'none';
        if (typeof alertCallback === 'function') {
            alertCallback();
        }
        alertCallback = null;
    });

    // ======================================================
    // GLOBAL EVENT LISTENERS & INITIALIZATION
    // ======================================================
    document.getElementById('cliente-logout').addEventListener('click', handleLogout);
    document.getElementById('lojista-logout').addEventListener('click', handleLogout);
    document.getElementById('admin-logout').addEventListener('click', handleLogout);
    
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = "none";
        }
        if(event.target == customAlert) {
            customAlert.style.display = "none";
             if (typeof alertCallback === 'function') alertCallback();
             alertCallback = null;
        }
    }
    
    // Check for cached login on start
    function checkCachedLogin() {
        const cachedCPF = localStorage.getItem('cachedCPF');
        if (cachedCPF) {
            const clientes = db.get('clientes');
            const cliente = clientes.find(c => c.cpf === cachedCPF);
            if (cliente) {
                state.currentUser = { type: 'cliente', data: cliente };
                showPage('cliente-panel');
            }
        }
    }

    // App Initialization
    initializeData();
    createSnow();
    checkCachedLogin();
});
