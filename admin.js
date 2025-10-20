document.addEventListener('DOMContentLoaded', () => {

    // --- UTILITIES ---
    const getFromStorage = (key) => {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error(`Erro ao ler ${key} do localStorage`, e);
            return [];
        }
    };
    
    const saveToStorage = (key, data) => {
        localStorage.setItem(key, JSON.stringify(data));
    };

    // --- MOCK DATA INITIALIZATION ---
    const inicializarDados = () => {
        if (getFromStorage('lojistas').length === 0) {
            const lojistasIniciais = [
                { id: 1, nomeLoja: 'Arezzo', responsavel: 'Maria Silva', usuario: 'arezzo', senha: '123' },
                { id: 2, nomeLoja: 'C&A', responsavel: 'João Santos', usuario: 'cea', senha: '123' },
                { id: 3, nomeLoja: 'Renner', responsavel: 'Carlos Pereira', usuario: 'renner', senha: '123' },
            ];
            saveToStorage('lojistas', lojistasIniciais);
        }
        // Para demonstração, vamos garantir que há compras para popular o gráfico
        if (getFromStorage('compras').length === 0) {
            const comprasIniciais = [
                { cpfCliente: '111.111.111-11', valor: 250, lojista: 'arezzo', data: new Date().toISOString() },
                { cpfCliente: '222.222.222-22', valor: 150, lojista: 'cea', data: new Date().toISOString() },
                { cpfCliente: '111.111.111-11', valor: 450, lojista: 'renner', data: new Date().toISOString() },
                { cpfCliente: '333.333.333-33', valor: 120, lojista: 'arezzo', data: new Date().toISOString() },
            ];
            saveToStorage('compras', comprasIniciais);
        }
    };

    // --- MODAL ---
    const modal = document.getElementById('lojista-modal');
    const modalTitle = document.getElementById('modal-title');
    const closeBtn = document.querySelector('.modal .close-btn');
    const lojistaForm = document.getElementById('lojista-form');
    const lojistaIdInput = document.getElementById('lojista-id');

    document.getElementById('add-lojista-btn').addEventListener('click', () => {
        lojistaIdInput.value = '';
        lojistaForm.reset();
        modalTitle.textContent = 'Adicionar Novo Lojista';
        modal.style.display = 'block';
    });

    closeBtn.addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target == modal) modal.style.display = 'none';
    });

    // --- CRUD LOJISTAS ---
    const carregarLojistas = () => {
        const lojistas = getFromStorage('lojistas');
        const tableBody = document.getElementById('lojistas-table-body');
        if (!tableBody) return;
        tableBody.innerHTML = '';
        lojistas.forEach(lojista => {
            const row = `
                <tr>
                    <td>${lojista.nomeLoja}</td>
                    <td>${lojista.responsavel}</td>
                    <td>${lojista.usuario}</td>
                    <td class="action-buttons">
                        <button class="edit-btn" data-id="${lojista.id}"><i class="fas fa-edit"></i></button>
                        <button class="delete-btn" data-id="${lojista.id}"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    };
    
    lojistaForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = lojistaIdInput.value;
        const novoLojista = {
            id: id ? parseInt(id) : Date.now(),
            nomeLoja: document.getElementById('nomeLoja').value,
            responsavel: document.getElementById('responsavel').value,
            usuario: document.getElementById('usuario').value,
            senha: document.getElementById('senha').value
        };

        let lojistas = getFromStorage('lojistas');
        if (id) {
            lojistas = lojistas.map(l => l.id === novoLojista.id ? novoLojista : l);
        } else {
            lojistas.push(novoLojista);
        }
        saveToStorage('lojistas', lojistas);
        modal.style.display = 'none';
        carregarLojistas();
    });

    document.getElementById('lojistas-table-body')?.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        
        const id = parseInt(btn.dataset.id);
        let lojistas = getFromStorage('lojistas');

        if (btn.classList.contains('delete-btn')) {
            if (confirm('Tem certeza que deseja excluir este lojista?')) {
                lojistas = lojistas.filter(l => l.id !== id);
                saveToStorage('lojistas', lojistas);
                carregarLojistas();
            }
        } else if (btn.classList.contains('edit-btn')) {
            const lojista = lojistas.find(l => l.id === id);
            if (lojista) {
                lojistaIdInput.value = lojista.id;
                document.getElementById('nomeLoja').value = lojista.nomeLoja;
                document.getElementById('responsavel').value = lojista.responsavel;
                document.getElementById('usuario').value = lojista.usuario;
                document.getElementById('senha').value = lojista.senha;
                modalTitle.textContent = 'Editar Lojista';
                modal.style.display = 'block';
            }
        }
    });

    // --- CARREGAR CLIENTES ---
    const carregarClientes = () => {
        const clientes = getFromStorage('clientes');
        const tableBody = document.getElementById('clientes-table-body');
        if (!tableBody) return;
        tableBody.innerHTML = '';
        clientes.forEach(cliente => {
            const row = `
                <tr>
                    <td>${cliente.nome}</td>
                    <td>${cliente.cpf}</td>
                    <td>${cliente.telefone}</td>
                    <td>${cliente.email}</td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    };

    // --- DASHBOARD ---
    const inicializarAdminDashboard = () => {
        const compras = getFromStorage('compras');
        const clientes = getFromStorage('clientes');
        const lojistas = getFromStorage('lojistas');

        let totalNumeros = 0;
        compras.forEach(compra => {
            if(compra.valor) totalNumeros += Math.floor(compra.valor / 100);
        });

        document.getElementById('admin-total-compras').textContent = compras.length;
        document.getElementById('admin-total-numeros').textContent = totalNumeros;
        document.getElementById('admin-total-clientes').textContent = clientes.length;

        const rankingList = document.getElementById('admin-ranking-lojistas');
        if (rankingList) {
            const ranking = {};
            compras.forEach(compra => {
                const lojistaInfo = lojistas.find(l => l.usuario === compra.lojista);
                const nomeLoja = lojistaInfo ? lojistaInfo.nomeLoja : 'Loja Desconhecida';
                const numerosGerados = Math.floor(compra.valor / 100);
                ranking[nomeLoja] = (ranking[nomeLoja] || 0) + numerosGerados;
            });
            
            rankingList.innerHTML = '';
            Object.entries(ranking).sort(([, a], [, b]) => b - a).forEach(([loja, numeros]) => {
                const li = document.createElement('li');
                li.textContent = `${loja} - ${numeros} números`;
                rankingList.appendChild(li);
            });
        }

        const canvas = document.getElementById('stats-chart');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (window.myAdminChart) {
                window.myAdminChart.destroy();
            }
            window.myAdminChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'],
                    datasets: [{
                        label: 'Números Gerados',
                        data: [compras.length * 2, totalNumeros * 1.5, clientes.length * 3, Math.random() * 50].map(v => Math.max(5, v)),
                        backgroundColor: '#fcb900',
                        borderColor: '#ff6900',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { beginAtZero: true } },
                    plugins: { legend: { display: false } }
                }
            });
        }
    };

    // --- NAVIGATION ---
    const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    const adminPages = document.querySelectorAll('.admin-page');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.getAttribute('data-page');

            adminPages.forEach(page => page.classList.remove('active'));
            document.getElementById(pageId)?.classList.add('active');

            navLinks.forEach(nav => nav.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // --- INITIALIZATION ---
    inicializarDados();
    inicializarAdminDashboard();
    carregarLojistas();
    carregarClientes();
});

