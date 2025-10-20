document.addEventListener('DOMContentLoaded', () => {

    // ======================================================
    // STATE & DATABASE SIMULATION (localStorage)
    // ======================================================
    let state = {
        currentUser: null, // { type: 'cliente', data: { ... } }
        currentPage: 'login-page',
    };

    const db = {
        get: (key) => JSON.parse(localStorage.getItem(key)) || [],
        set: (key, data) => localStorage.setItem(key, JSON.stringify(data)),
    };
    
    // Helper to remove formatting from CPF (dots, dashes)
    function normalizeCPF(cpf) {
        if (typeof cpf !== 'string') return '';
        return cpf.replace(/[^\d]/g, '');
    }

    function initializeData() {
        if (!localStorage.getItem('lojistas')) {
            db.set('lojistas', [
                { id: 1, nomeLoja: 'Arezzo', responsavel: 'Carlos Silva', usuario: 'arezzo', senha: '123' },
                { id: 2, nomeLoja: 'C&A', responsavel: 'Maria Oliveira', usuario: 'cea', senha: '123' },
            ]);
        }
        if (!localStorage.getItem('clientes')) {
            db.set('clientes', [
                { nome: 'Ana Paula', cpf: '111.111.111-11', telefone: '11988887777', email: 'ana@email.com', numerosSorte: [] },
                { nome: 'Bruno Costa', cpf: '222.222.222-22', telefone: '11999998888', email: 'bruno@email.com', numerosSorte: [] },
            ]);
        }
        if (!localStorage.getItem('compras')) {
            db.set('compras', []);
        }
    }

    // ======================================================
    // UI RENDERING & NAVIGATION
    // ======================================================
    function showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        const activePage = document.getElementById(pageId);
        if (activePage) {
            activePage.classList.add('active');
            state.currentPage = pageId;
            if (pageId === 'cliente-panel') {
                renderClientePanel();
            }
        }
    }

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
    // LOGIN & REGISTER LOGIC
    // ======================================================
    const loginFormContainer = document.getElementById('login-form-container');

    function showLoginForm() {
        const formHTML = `
            <h3>Login de Cliente</h3>
            <form id="login-form">
                <div class="input-group">
                    <label for="cpf">CPF</label>
                    <input type="text" id="cpf" placeholder="000.000.000-00" required>
                </div>
                <button type="submit" class="submit-btn">Entrar</button>
            </form>
            <p>Não tem cadastro? <a href="#" id="show-register-form">Cadastre-se aqui</a></p>
        `;
        loginFormContainer.innerHTML = formHTML;
        document.getElementById('login-form').addEventListener('submit', handleLogin);
        document.getElementById('show-register-form').addEventListener('click', showRegisterForm);
    }

    function showRegisterForm(e) {
        if(e) e.preventDefault();
        const formHTML = `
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
        document.getElementById('back-to-login').addEventListener('click', (e) => {
            e.preventDefault();
            showLoginForm();
        });
    }

    function handleLogin(e) {
        e.preventDefault();
        const rawCpf = document.getElementById('cpf').value;
        const normalizedCpf = normalizeCPF(rawCpf);

        const clientes = db.get('clientes');
        const cliente = clientes.find(c => normalizeCPF(c.cpf) === normalizedCpf);
        
        if (cliente) {
            state.currentUser = { type: 'cliente', data: cliente };
            localStorage.setItem('cachedCPF', normalizedCpf); // Save normalized CPF to cache
            showPage('cliente-panel');
        } else {
            showAlert('Erro', 'CPF não encontrado. Por favor, cadastre-se.');
        }
    }

    function handleRegister(e) {
        e.preventDefault();
        const rawCpf = document.getElementById('reg-cpf').value;
        
        const newCliente = {
            nome: document.getElementById('reg-nome').value,
            cpf: rawCpf, // Keep formatting for display, normalize for checks/storage
            telefone: document.getElementById('reg-tel').value,
            email: document.getElementById('reg-email').value,
            numerosSorte: []
        };
        
        const normalizedNewCpf = normalizeCPF(newCliente.cpf);
        const clientes = db.get('clientes');

        if (clientes.some(c => normalizeCPF(c.cpf) === normalizedNewCpf)) {
            showAlert('Erro', 'Este CPF já está cadastrado.');
            return;
        }
        
        clientes.push(newCliente);
        db.set('clientes', clientes);

        // Auto-login after successful registration
        showAlert('Sucesso', 'Cadastro realizado! Acessando seu painel...', () => {
            state.currentUser = { type: 'cliente', data: newCliente };
            localStorage.setItem('cachedCPF', normalizedNewCpf); // Save normalized CPF to cache
            showPage('cliente-panel');
        });
    }

    function handleLogout() {
        state.currentUser = null;
        localStorage.removeItem('cachedCPF');
        showPage('login-page');
        showLoginForm();
    }

    // ======================================================
    // CLIENTE PANEL LOGIC
    // ======================================================
    function renderClientePanel() {
        if (!state.currentUser || state.currentUser.type !== 'cliente') return;
        
        const clientes = db.get('clientes');
        const normalizedCurrentCpf = normalizeCPF(state.currentUser.data.cpf);
        const currentUserData = clientes.find(c => normalizeCPF(c.cpf) === normalizedCurrentCpf);
        
        if(!currentUserData) {
            handleLogout();
            return;
        }
        state.currentUser.data = currentUserData;

        document.getElementById('cliente-welcome').innerText = `Olá, ${state.currentUser.data.nome.split(' ')[0]}!`;
        const compras = db.get('compras').filter(c => normalizeCPF(c.cpfCliente) === normalizedCurrentCpf);
        document.getElementById('compras-registradas').innerText = compras.length;
        document.getElementById('numeros-recebidos').innerText = state.currentUser.data.numerosSorte.length;

        const listElement = document.getElementById('lucky-numbers-list');
        listElement.innerHTML = '';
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

    document.getElementById('scan-qr-btn').addEventListener('click', () => document.getElementById('qr-file-input').click());

    document.getElementById('qr-file-input').addEventListener('change', () => {
        showAlert('QR Code "Lido"', 'Simulando leitura de QR Code...');
        const fakeCNPJs = ['11.222.333/0001-44', '44.555.666/0001-77'];
        document.getElementById('manual-cnpj').value = fakeCNPJs[Math.floor(Math.random() * fakeCNPJs.length)];
        document.getElementById('manual-nf').value = Math.floor(100000 + Math.random() * 900000);
        document.getElementById('manual-valor').value = (Math.random() * 500 + 50).toFixed(2);
        document.getElementById('qr-file-input').value = '';
    });
    
    document.getElementById('manual-register-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!state.currentUser) return;

        const valor = parseFloat(document.getElementById('manual-valor').value);
        const numeroDeTickets = Math.floor(valor / 100);

        if (numeroDeTickets > 0) {
            let novosNumeros = Array.from({ length: numeroDeTickets }, () => `PSH2025-${Math.random().toString(36).substr(2, 5).toUpperCase()}`);
            
            const clientes = db.get('clientes');
            const normalizedCurrentCpf = normalizeCPF(state.currentUser.data.cpf);
            const clienteIndex = clientes.findIndex(c => normalizeCPF(c.cpf) === normalizedCurrentCpf);
            
            if (clienteIndex !== -1) {
                clientes[clienteIndex].numerosSorte.push(...novosNumeros);
                db.set('clientes', clientes);

                const compras = db.get('compras');
                compras.push({
                    cpfCliente: state.currentUser.data.cpf,
                    cnpjLoja: document.getElementById('manual-cnpj').value,
                    numNota: document.getElementById('manual-nf').value,
                    valor,
                    numerosGerados: novosNumeros,
                    data: new Date().toISOString()
                });
                db.set('compras', compras);
                
                showAlert('🎉 Sucesso!', `Você gerou ${numeroDeTickets} número(s) da sorte: ${novosNumeros.join(', ')}`);
                document.getElementById('manual-register-form').reset();
                renderClientePanel();
            }
        } else {
            showAlert('Aviso', 'O valor da compra não é suficiente para gerar um número da sorte (mínimo R$100.00).');
        }
    });
    
    // ======================================================
    // CUSTOM ALERT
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

    // ======================================================
    // INITIALIZATION
    // ======================================================
    document.getElementById('cliente-logout').addEventListener('click', handleLogout);
    
    function checkCachedLogin() {
        const cachedCPF = localStorage.getItem('cachedCPF'); // This is now always normalized
        if (cachedCPF) {
            const clientes = db.get('clientes');
            const cliente = clientes.find(c => normalizeCPF(c.cpf) === cachedCPF);
            if (cliente) {
                state.currentUser = { type: 'cliente', data: cliente };
                showPage('cliente-panel');
            } else {
                localStorage.removeItem('cachedCPF'); // Clean up invalid cache
                showLoginForm();
            }
        } else {
            showLoginForm();
        }
    }

    initializeData();
    createSnow();
    checkCachedLogin();
});

