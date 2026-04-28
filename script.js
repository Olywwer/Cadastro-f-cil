// Configuração
const API_URL = 'http://localhost:3000/usuarios';
const STORAGE_KEY = 'cadastro_facil_usuarios';

let usuarios = [];
let editando = false;
let usuarioAtualBusca = null;
let storageMode = 'local'; // 'local' ou 'api'

// Elementos DOM
const form = document.getElementById('usuarioForm');
const usuarioIdManual = document.getElementById('usuarioIdManual');
const usuarioIdInput = document.getElementById('usuarioId');
const nomeInput = document.getElementById('nome');
const sobrenomeInput = document.getElementById('sobrenome');
const cpfInput = document.getElementById('cpf');
const emailInput = document.getElementById('email');
const senhaInput = document.getElementById('senha');
const ruaInput = document.getElementById('rua');
const cepInput = document.getElementById('cep');
const cidadeInput = document.getElementById('cidade');
const estadoSelect = document.getElementById('estado');
const telefoneInput = document.getElementById('telefone');
const formTitle = document.getElementById('formTitle');
const listaUsuarios = document.getElementById('listaUsuarios');
const limparFormBtn = document.getElementById('limparFormBtn');
const totalUsuariosSpan = document.getElementById('totalUsuarios');

// Elementos de busca
const buscarIdInput = document.getElementById('buscarId');
const buscarIdBtn = document.getElementById('buscarIdBtn');
const limparBuscaBtn = document.getElementById('limparBuscaBtn');
const resultadoBuscaId = document.getElementById('resultadoBuscaId');
const editarManualBtn = document.getElementById('editarManualBtn');
const excluirManualBtn = document.getElementById('excluirManualBtn');

// Elementos de controle
const exportDataBtn = document.getElementById('exportDataBtn');
const importDataBtn = document.getElementById('importDataBtn');
const clearAllDataBtn = document.getElementById('clearAllDataBtn');
const syncToLocalBtn = document.getElementById('syncToLocalBtn');
const syncToAPIBtn = document.getElementById('syncToAPIBtn');
const importFile = document.getElementById('importFile');

// ========== FUNÇÕES DE ARMAZENAMENTO LOCAL ==========

function salvarLocalStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarios));
        return true;
    } catch (error) {
        console.error('Erro ao salvar:', error);
        return false;
    }
}

function carregarLocalStorage() {
    try {
        const dados = localStorage.getItem(STORAGE_KEY);
        if (dados) {
            usuarios = JSON.parse(dados);
        } else {
            usuarios = [];
        }
        return true;
    } catch (error) {
        console.error('Erro ao carregar:', error);
        return false;
    }
}

// ========== FUNÇÕES DA API ==========

async function carregarAPI() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Erro ao carregar');
        usuarios = await response.json();
        return true;
    } catch (error) {
        console.error('Erro na API:', error);
        return false;
    }
}

async function salvarAPI(usuario, method = 'POST', id = null) {
    try {
        let url = API_URL;
        let options = {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(usuario)
        };
        
        if (method === 'PUT' && id) {
            url = `${API_URL}/${id}`;
        } else if (method === 'DELETE' && id) {
            url = `${API_URL}/${id}`;
            options = { method: 'DELETE' };
        }
        
        const response = await fetch(url, options);
        if (!response.ok) throw new Error('Erro na operação');
        return true;
    } catch (error) {
        console.error('Erro na API:', error);
        return false;
    }
}

// ========== FUNÇÕES PRINCIPAIS ==========

// Alternar modo de armazenamento
async function setStorageMode(mode) {
    storageMode = mode;
    const statusDiv = document.getElementById('storageStatus');
    
    if (mode === 'local') {
        carregarLocalStorage();
        statusDiv.innerHTML = '<span class="badge bg-success"><i class="bi bi-check-circle"></i> Modo Local Storage ativado</span>';
        mostrarMensagem('Modo Local Storage ativado! Os dados são salvos no navegador.', 'sucesso');
    } else {
        const success = await carregarAPI();
        if (success) {
            statusDiv.innerHTML = '<span class="badge bg-info"><i class="bi bi-cloud"></i> Modo API (db.json) ativado</span>';
            mostrarMensagem('Modo API ativado! Certifique-se que o JSON-Server está rodando.', 'sucesso');
        } else {
            statusDiv.innerHTML = '<span class="badge bg-danger"><i class="bi bi-exclamation-triangle"></i> Erro na API - Verifique o servidor</span>';
            mostrarMensagem('Erro ao conectar com a API. Verifique se o JSON-Server está rodando em http://localhost:3000', 'erro');
            // Voltar para modo local
            document.getElementById('modeLocal').checked = true;
            storageMode = 'local';
            carregarLocalStorage();
        }
    }
    
    renderizarTabela(usuarios);
    atualizarTotal();
}

// Carregar dados conforme modo
async function carregarDados() {
    if (storageMode === 'local') {
        carregarLocalStorage();
    } else {
        await carregarAPI();
    }
    renderizarTabela(usuarios);
    atualizarTotal();
}

// Sincronizar Local -> API
async function syncLocalToAPI() {
    mostrarMensagem('Sincronizando dados do Local para a API...', 'info');
    let sucessos = 0;
    
    for (const usuario of usuarios) {
        const success = await salvarAPI(usuario, 'POST');
        if (success) sucessos++;
    }
    
    if (sucessos === usuarios.length) {
        mostrarMensagem(`✅ Sincronizado ${sucessos} usuários para a API!`, 'sucesso');
    } else {
        mostrarMensagem(`⚠️ Sincronizados ${sucessos} de ${usuarios.length} usuários.`, 'erro');
    }
}

// Sincronizar API -> Local
async function syncAPIToLocal() {
    mostrarMensagem('Sincronizando dados da API para o Local...', 'info');
    const success = await carregarAPI();
    if (success) {
        salvarLocalStorage();
        renderizarTabela(usuarios);
        atualizarTotal();
        mostrarMensagem(`✅ Sincronizados ${usuarios.length} usuários da API para o Local!`, 'sucesso');
    } else {
        mostrarMensagem('❌ Erro ao sincronizar dados da API.', 'erro');
    }
}

// Exportar dados
function exportarDados() {
    const dados = {
        usuarios: usuarios,
        exportadoEm: new Date().toISOString(),
        versao: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `usuarios_${storageMode}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    mostrarMensagem('✅ Dados exportados com sucesso!', 'sucesso');
}

// Importar dados
function importarDados(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const dados = JSON.parse(e.target.result);
            if (dados.usuarios && Array.isArray(dados.usuarios)) {
                usuarios = dados.usuarios;
                
                if (storageMode === 'local') {
                    salvarLocalStorage();
                } else {
                    // Salvar na API
                    for (const usuario of usuarios) {
                        salvarAPI(usuario, 'POST');
                    }
                }
                
                renderizarTabela(usuarios);
                atualizarTotal();
                mostrarMensagem('✅ Dados importados com sucesso!', 'sucesso');
            } else {
                throw new Error('Formato inválido');
            }
        } catch (error) {
            mostrarMensagem('❌ Erro ao importar dados. Arquivo inválido!', 'erro');
        }
    };
    reader.readAsText(file);
}

// Limpar todos os dados
function limparTodosDados() {
    const modalHTML = `
        <div class="modal fade" id="clearModal" tabindex="-1" data-bs-backdrop="static">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header bg-danger text-white">
                        <h5 class="modal-title">
                            <i class="bi bi-exclamation-triangle-fill me-2"></i>
                            Atenção!
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p>Tem certeza que deseja limpar TODOS os dados?</p>
                        <p class="fw-bold text-danger">Esta ação irá excluir todos os usuários cadastrados!</p>
                        <p class="text-muted small">⚠️ Esta ação não pode ser desfeita!</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle me-2"></i>Cancelar
                        </button>
                        <button type="button" class="btn btn-danger" id="confirmClearBtn">
                            <i class="bi bi-trash me-2"></i>Sim, limpar tudo
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = new bootstrap.Modal(document.getElementById('clearModal'));
    modal.show();
    
    document.getElementById('confirmClearBtn').addEventListener('click', async () => {
        if (storageMode === 'local') {
            usuarios = [];
            salvarLocalStorage();
        } else {
            for (const usuario of usuarios) {
                await salvarAPI(null, 'DELETE', usuario.id);
            }
            usuarios = [];
        }
        
        renderizarTabela(usuarios);
        atualizarTotal();
        limparBuscaPorId();
        resetarFormulario();
        modal.hide();
        mostrarMensagem('🗑️ Todos os dados foram limpos!', 'sucesso');
        setTimeout(() => {
            document.getElementById('clearModal')?.remove();
        }, 500);
    });
    
    document.getElementById('clearModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

// ========== FUNÇÕES CRUD ==========

function gerarIdAuto() {
    if (usuarios.length === 0) return '1';
    const numeros = usuarios.map(u => {
        const num = parseInt(u.id);
        return isNaN(num) ? 0 : num;
    });
    const maxNum = Math.max(...numeros, 0);
    return String(maxNum + 1);
}

function idExiste(id, ignorarId = null) {
    return usuarios.some(u => u.id === id && u.id !== ignorarId);
}

function aplicarMascaras() {
    cpfInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
            e.target.value = value;
        }
    });

    telefoneInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            if (value.length === 2) {
                value = value.replace(/(\d{2})/, '($1) ');
            }
            if (value.length >= 7) {
                value = value.replace(/(\d{5})(\d)/, '$1-$2');
            }
            e.target.value = value;
        }
    });

    cepInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 5) {
            value = value.replace(/(\d{5})(\d)/, '$1-$2');
            e.target.value = value.substring(0, 9);
        }
    });
}

function renderizarTabela(usuariosList) {
    if (!usuariosList || usuariosList.length === 0) {
        listaUsuarios.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-5">
                    <i class="bi bi-inbox display-4 text-muted"></i>
                    <p class="mt-2 text-muted">Nenhum usuário encontrado</p>
                </td>
            </tr>
        `;
        return;
    }

    listaUsuarios.innerHTML = usuariosList.map(usuario => `
        <tr>
            <td><span class="badge bg-secondary">${usuario.id}</span></td>
            <td><strong>${usuario.nome} ${usuario.sobrenome}</strong></td>
            <td>${usuario.cpf}</td>
            <td>${usuario.email}</td>
            <td>${usuario.telefone}</td>
            <td>${usuario.rua}</td>
            <td>${usuario.cidade}/${usuario.estado}<br><small class="text-muted">CEP: ${usuario.cep}</small></td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick="editarUsuario('${usuario.id}')">
                    <i class="bi bi-pencil-square"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="confirmarExclusao('${usuario.id}')">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function atualizarTotal() {
    totalUsuariosSpan.textContent = usuarios.length;
}

function mostrarMensagem(msg, tipo) {
    const div = document.getElementById('mensagem');
    const alertClass = tipo === 'sucesso' ? 'success' : tipo === 'erro' ? 'danger' : 'info';
    div.innerHTML = `
        <div class="alert alert-${alertClass} alert-dismissible fade show animate__animated animate__fadeInRight" role="alert">
            <i class="bi bi-${tipo === 'sucesso' ? 'check-circle' : tipo === 'erro' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
            ${msg}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    setTimeout(() => {
        const alert = div.querySelector('.alert');
        if (alert) {
            alert.classList.remove('show');
            setTimeout(() => div.innerHTML = '', 300);
        }
    }, 3000);
}

async function buscarUsuarioPorId() {
    const id = buscarIdInput.value.trim();
    
    if (!id) {
        mostrarMensagem('Digite um ID para buscar!', 'erro');
        return;
    }
    
    const usuario = usuarios.find(u => u.id === id);
    
    if (usuario) {
        usuarioAtualBusca = usuario;
        editarManualBtn.disabled = false;
        excluirManualBtn.disabled = false;
        
        resultadoBuscaId.style.display = 'block';
        resultadoBuscaId.innerHTML = `
            <div class="card usuario-card animate__animated animate__fadeIn">
                <div class="card-body">
                    <h5 class="card-title text-success">
                        <i class="bi bi-check-circle-fill"></i> Usuário encontrado!
                    </h5>
                    <div class="row mt-3">
                        <div class="col-md-6">
                            <p class="mb-1"><strong>ID:</strong> ${usuario.id}</p>
                            <p class="mb-1"><strong>Nome:</strong> ${usuario.nome} ${usuario.sobrenome}</p>
                            <p class="mb-1"><strong>CPF:</strong> ${usuario.cpf}</p>
                            <p class="mb-1"><strong>E-mail:</strong> ${usuario.email}</p>
                        </div>
                        <div class="col-md-6">
                            <p class="mb-1"><strong>Telefone:</strong> ${usuario.telefone}</p>
                            <p class="mb-1"><strong>Endereço:</strong> ${usuario.rua}</p>
                            <p class="mb-1"><strong>CEP:</strong> ${usuario.cep}</p>
                            <p class="mb-1"><strong>Cidade/UF:</strong> ${usuario.cidade}/${usuario.estado}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        mostrarMensagem('Usuário encontrado!', 'sucesso');
    } else {
        usuarioAtualBusca = null;
        editarManualBtn.disabled = true;
        excluirManualBtn.disabled = true;
        resultadoBuscaId.style.display = 'block';
        resultadoBuscaId.innerHTML = `
            <div class="alert alert-danger animate__animated animate__fadeIn">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                Nenhum usuário encontrado com o ID ${id}
            </div>
        `;
        mostrarMensagem('Usuário não encontrado!', 'erro');
    }
}

function limparBuscaPorId() {
    buscarIdInput.value = '';
    resultadoBuscaId.style.display = 'none';
    resultadoBuscaId.innerHTML = '';
    usuarioAtualBusca = null;
    editarManualBtn.disabled = true;
    excluirManualBtn.disabled = true;
}

function editarUsuarioManual() {
    if (usuarioAtualBusca) {
        editarUsuario(usuarioAtualBusca.id);
    } else {
        mostrarMensagem('Nenhum usuário encontrado para editar!', 'erro');
    }
}

function excluirUsuarioManual() {
    if (usuarioAtualBusca) {
        confirmarExclusao(usuarioAtualBusca.id);
    } else {
        mostrarMensagem('Nenhum usuário encontrado para excluir!', 'erro');
    }
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    let idFinal = usuarioIdManual.value.trim();
    
    if (!idFinal && !editando) {
        idFinal = gerarIdAuto();
    }
    
    if (!idFinal && editando) {
        idFinal = usuarioIdInput.value;
    }
    
    if (!editando && idExiste(idFinal)) {
        mostrarMensagem(`O ID "${idFinal}" já está em uso.`, 'erro');
        return;
    }
    
    const usuario = {
        id: idFinal,
        nome: nomeInput.value.trim(),
        sobrenome: sobrenomeInput.value.trim(),
        cpf: cpfInput.value.trim(),
        email: emailInput.value.trim(),
        senha: senhaInput.value.trim(),
        rua: ruaInput.value.trim(),
        cep: cepInput.value.trim(),
        cidade: cidadeInput.value.trim(),
        estado: estadoSelect.value,
        telefone: telefoneInput.value.trim()
    };

    for (let key in usuario) {
        if (!usuario[key] && key !== 'senha' && key !== 'id') {
            mostrarMensagem('Por favor, preencha todos os campos!', 'erro');
            return;
        }
    }
    
    if (!usuario.senha && !editando) {
        mostrarMensagem('Por favor, preencha a senha!', 'erro');
        return;
    }

    const cpfExistente = usuarios.find(u => u.cpf === usuario.cpf && u.id != usuarioIdInput.value);
    if (cpfExistente) {
        mostrarMensagem('Este CPF já está cadastrado!', 'erro');
        return;
    }

    const emailExistente = usuarios.find(u => u.email === usuario.email && u.id != usuarioIdInput.value);
    if (emailExistente) {
        mostrarMensagem('Este e-mail já está cadastrado!', 'erro');
        return;
    }

    if (editando && usuarioIdInput.value) {
        const index = usuarios.findIndex(u => u.id == usuarioIdInput.value);
        if (index !== -1) {
            const usuarioAtual = usuarios[index];
            if (!usuario.senha) {
                usuario.senha = usuarioAtual.senha;
            }
            usuarios[index] = usuario;
            
            if (storageMode === 'local') {
                salvarLocalStorage();
            } else {
                await salvarAPI(usuario, 'PUT', usuario.id);
            }
            
            mostrarMensagem('✅ Usuário atualizado com sucesso!', 'sucesso');
            resetarFormulario();
            renderizarTabela(usuarios);
            atualizarTotal();
            limparBuscaPorId();
        }
    } else {
        usuarios.push(usuario);
        
        if (storageMode === 'local') {
            salvarLocalStorage();
        } else {
            await salvarAPI(usuario, 'POST');
        }
        
        mostrarMensagem(`✅ Usuário cadastrado com sucesso! ID: ${usuario.id}`, 'sucesso');
        resetarFormulario();
        renderizarTabela(usuarios);
        atualizarTotal();
    }
});

window.editarUsuario = (id) => {
    const usuario = usuarios.find(u => u.id === id);
    if (usuario) {
        usuarioIdManual.value = usuario.id;
        usuarioIdInput.value = usuario.id;
        nomeInput.value = usuario.nome;
        sobrenomeInput.value = usuario.sobrenome;
        cpfInput.value = usuario.cpf;
        emailInput.value = usuario.email;
        senhaInput.value = '';
        senhaInput.placeholder = 'Digite uma nova senha (opcional)';
        ruaInput.value = usuario.rua;
        cepInput.value = usuario.cep;
        cidadeInput.value = usuario.cidade;
        estadoSelect.value = usuario.estado;
        telefoneInput.value = usuario.telefone;
        
        editando = true;
        formTitle.innerHTML = '<i class="bi bi-pencil-square text-primary me-2"></i>Editando Usuário';
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="bi bi-arrow-repeat me-2"></i>Atualizar Usuário';
        
        usuarioIdManual.disabled = true;
        usuarioIdManual.classList.add('bg-light');
        
        document.querySelector('.col-lg-5').scrollIntoView({ behavior: 'smooth' });
        
        mostrarMensagem('Modo edição ativado.', 'info');
    }
};

window.confirmarExclusao = (id) => {
    const usuario = usuarios.find(u => u.id === id);
    
    const modalHTML = `
        <div class="modal fade" id="confirmModal" tabindex="-1" data-bs-backdrop="static">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header bg-danger text-white">
                        <h5 class="modal-title">
                            <i class="bi bi-exclamation-triangle-fill me-2"></i>
                            Confirmar Exclusão
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p>Tem certeza que deseja excluir o usuário?</p>
                        <p class="fw-bold text-danger">ID: ${usuario?.id}</p>
                        <p class="fw-bold">"${usuario?.nome} ${usuario?.sobrenome}"</p>
                        <p class="text-muted small">⚠️ Esta ação não pode ser desfeita!</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            <i class="bi bi-x-circle me-2"></i>Cancelar
                        </button>
                        <button type="button" class="btn btn-danger" onclick="deletarUsuario('${id}')">
                            <i class="bi bi-trash me-2"></i>Sim, excluir
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    const existingModal = document.getElementById('confirmModal');
    if (existingModal) existingModal.remove();
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
    modal.show();
};

window.deletarUsuario = async (id) => {
    const index = usuarios.findIndex(u => u.id === id);
    if (index !== -1) {
        usuarios.splice(index, 1);
        
        if (storageMode === 'local') {
            salvarLocalStorage();
        } else {
            await salvarAPI(null, 'DELETE', id);
        }
        
        mostrarMensagem('✅ Usuário excluído com sucesso!', 'sucesso');
        renderizarTabela(usuarios);
        atualizarTotal();
        limparBuscaPorId();
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('confirmModal'));
        if (modal) modal.hide();
    }
};

function resetarFormulario() {
    form.reset();
    usuarioIdManual.value = '';
    usuarioIdInput.value = '';
    editando = false;
    senhaInput.placeholder = 'Digite a senha';
    formTitle.innerHTML = '<i class="bi bi-person-plus-fill text-primary me-2"></i>Cadastrar Novo Usuário';
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.innerHTML = '<i class="bi bi-save me-2"></i>Salvar Usuário';
    
    usuarioIdManual.disabled = false;
    usuarioIdManual.classList.remove('bg-light');
}

// ========== TEMA ==========
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    const icon = themeToggle.querySelector('i');
    const text = themeToggle.querySelector('span');
    
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'dark') {
        body.classList.add('dark-theme');
        icon.className = 'bi bi-sun-fill';
        text.textContent = 'Claro';
    } else {
        body.classList.remove('dark-theme');
        icon.className = 'bi bi-moon-fill';
        text.textContent = 'Escuro';
    }
    
    themeToggle.addEventListener('click', () => {
        if (body.classList.contains('dark-theme')) {
            body.classList.remove('dark-theme');
            localStorage.setItem('theme', 'light');
            icon.className = 'bi bi-moon-fill';
            text.textContent = 'Escuro';
            mostrarMensagem('🌞 Tema claro ativado!', 'info');
        } else {
            body.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark');
            icon.className = 'bi bi-sun-fill';
            text.textContent = 'Claro';
            mostrarMensagem('🌙 Tema escuro ativado!', 'info');
        }
    });
}

// ========== EVENTOS ==========
limparFormBtn.addEventListener('click', () => {
    resetarFormulario();
    mostrarMensagem('Formulário limpo!', 'sucesso');
});

buscarIdBtn.addEventListener('click', buscarUsuarioPorId);
limparBuscaBtn.addEventListener('click', limparBuscaPorId);
editarManualBtn.addEventListener('click', editarUsuarioManual);
excluirManualBtn.addEventListener('click', excluirUsuarioManual);

buscarIdInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') buscarUsuarioPorId();
});

exportDataBtn.addEventListener('click', exportarDados);
importDataBtn.addEventListener('click', () => importFile.click());
clearAllDataBtn.addEventListener('click', limparTodosDados);
syncToLocalBtn.addEventListener('click', syncAPIToLocal);
syncToAPIBtn.addEventListener('click', syncLocalToAPI);

importFile.addEventListener('change', (e) => {
    if (e.target.files[0]) {
        importarDados(e.target.files[0]);
        e.target.value = '';
    }
});

// Modo de armazenamento
document.getElementById('modeLocal').addEventListener('change', () => setStorageMode('local'));
document.getElementById('modeAPI').addEventListener('change', () => setStorageMode('api'));

// ========== INICIALIZAÇÃO ==========
aplicarMascaras();
initTheme();
setStorageMode('local');