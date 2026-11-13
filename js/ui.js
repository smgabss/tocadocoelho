/**
 * JS UI Layer
 * Criação da interface DOM, injetando no `#app`
 */

const playerNames = {
    'O Revoltado': 'Oliver (Sol)',
    'A Angustiada': 'Nemes1s (Lua)',
    'A Sanguessuga': 'Eliza (Sam)',
    'O Pilantra': 'Kenan (Gab)',
    'A Oráculo': 'Echo (Mari)'
};

const UI = {
    container: null,
    
    mount: () => {
        UI.container = document.getElementById('app');
    },

    setTheme: (themeClass) => {
        document.body.className = `font-sans antialiased ${themeClass}`;
    },

    htmlToElement: (html) => {
        const template = document.createElement('template');
        html = html.trim();
        template.innerHTML = html;
        return template.content.firstChild;
    },

    clear: () => {
        if(UI.container) UI.container.innerHTML = '';
    },

    renderLoading: (msg = "Carregando...") => {
        UI.clear();
        const html = `
            <div class="flex flex-col items-center justify-center flex-1 h-full min-h-[60vh] animate-pulse">
                <img src="./rock2.png" alt="Loading" class="w-16 h-16 drop-shadow-md mb-4 opacity-50">
                <h1 class="text-3xl font-bold tracking-widest text-white/50 uppercase">Toca do Coelho</h1>
                <p class="text-white/30 mt-2">${msg}</p>
            </div>
        `;
        UI.container.appendChild(UI.htmlToElement(html));
    },

    renderLogin: (onSubmit) => {
        UI.clear();
        const html = `
            <div class="flex-1 flex flex-col items-center justify-center py-12 px-4 animate-fade-in">
                <div class="text-center mb-8 flex flex-col items-center justify-center">
                    <img src="./rock2.png" alt="Toca do Coelho Logo" class="w-16 h-16 drop-shadow-2xl mb-4 pointer-events-none">
                    <h1 class="text-4xl font-bold tracking-widest text-white uppercase" style="text-shadow: 0 0 20px rgba(255,255,255,0.2);">Toca do Coelho</h1>
                </div>
                <div class="card w-full max-w-sm">
                    <h2 class="text-2xl font-bold text-center mb-8 uppercase tracking-wider text-white">Entrar na Toca</h2>
                    <form id="login-form" class="space-y-6">
                        <div>
                            <label class="block text-sm font-medium mb-2 text-white/60">Codinome</label>
                            <input type="text" id="codinome" name="username" autocomplete="username" class="input-field" placeholder="Seu codinome" required>
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-2 text-white/60">Senha</label>
                            <input type="password" id="senha" name="password" autocomplete="current-password" class="input-field" placeholder="Sua senha secreta" required>
                        </div>
                        <button type="submit" class="w-full btn-primary font-bold uppercase tracking-wider rounded-lg px-4 py-3 transition-all">Acessar</button>
                    </form>
                </div>
            </div>
        `;
        const el = UI.htmlToElement(html);
        UI.container.appendChild(el);

        const form = document.getElementById('login-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            onSubmit(document.getElementById('codinome').value.trim(), document.getElementById('senha').value.trim());
        });
    },

    renderPlayerDashboard: (user, vantagens, actions) => {
        UI.clear();
        const temSaldo = (custo) => user.pontosDeSangue >= custo;
        
        const vantagensFeitas = user.vantagens || [];
        
        const html = `
            <div class="w-full animate-fade-in pb-20">
                <header class="flex justify-between items-center py-6 mb-8 border-b border-white/10">
                    <div class="flex items-center gap-5">
                        <img src="./rock2.png" alt="Logo" class="w-14 h-14 drop-shadow-xl hidden md:block" onerror="this.style.display='none'">
                        <div>
                            <h1 class="text-3xl font-bold uppercase tracking-widest text-highlight">${user.codinome}</h1>
                            <p class="text-white/50 text-sm mt-1">${playerNames[user.codinome] || "Jogador(a)"}</p>
                        </div>
                    </div>
                    <div class="flex gap-4 items-center">
                        <div class="card !p-4 flex items-center gap-3">
                            <span class="text-3xl font-bold text-highlight">${user.pontosDeSangue}</span>
                            <div class="w-8 h-8 rounded-full bg-red-900/30 flex items-center justify-center">
                                <img src="./bloodpoints.webp" alt="Pontos de Sangue" onerror="this.style.display='none';">
                            </div>
                        </div>
                        <button id="btn-logout" class="text-white/50 hover:text-white uppercase text-sm p-2 transition-colors">
                            ${actions.isMasterView ? 'Voltar pro Dashboard' : 'Sair'}
                        </button>
                    </div>
                </header>

                <main>
                    <h2 class="text-2xl font-bold mb-6 text-white/90">Teia de Sangue</h2>
                    ${vantagens.length === 0 ? '<p class="text-white/50">Nenhuma vantagem disponível momento.</p>' : ''}
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        ${vantagens.map(v => {
                            const isLocked = v.isLocked === true;
                            const podeComprar = temSaldo(v.custo) && !isLocked;
                            const botaoDisabled = (!podeComprar || isLocked) ? 'opacity-50 cursor-not-allowed' : 'btn-primary bg-[#050505]';
                            const textoBotao = isLocked ? 'Bloqueado' : (!temSaldo(v.custo) ? 'Sangue Insuficiente' : `Comprar - ${v.custo} pts`);
                            const cardOpacity = isLocked ? 'opacity-60 grayscale-[50%]' : '';
                            
                            return `
                                <div class="card flex flex-col justify-between ${cardOpacity}">
                                    <div>
                                        <div class="flex justify-between items-start mb-2">
                                            <h3 class="text-xl font-bold text-white/90">${v.nome}</h3>
                                            <span class="text-xs uppercase px-2 py-1 bg-white/10 rounded text-white/70">${v.tipo}</span>
                                        </div>
                                        ${isLocked ? `
                                            <div class="flex flex-col items-center justify-center my-6">
                                                <img src="./cadeado.png" class="w-12 h-12 opacity-80 mb-3" onerror="this.style.display='none'">
                                                ${v.preRequisito ? `<p class="text-mestre-orange text-xs text-center border border-mestre-orange/30 rounded p-1.5 w-full bg-black/40">Pré-Requisito: ${v.preRequisito}</p>` : ''}
                                            </div>
                                        ` : `
                                            <p class="text-white/60 text-sm mb-4 min-h-[4rem]">${v.descricao}</p>
                                            ${v.crisUrl ? `<a href="${v.crisUrl}" target="_blank" class="text-xs text-blue-400 hover:text-blue-300 underline mb-4 inline-block">C.R.I.S.</a>` : ''}
                                        `}
                                    </div>
                                    <button class="w-full font-bold uppercase tracking-wider rounded-lg px-4 py-3 transition-all flex items-center justify-center gap-2 ${botaoDisabled}" 
                                            data-id="${v.id}"
                                            ${!podeComprar ? 'disabled title="Você não pode comprar esta Vantagem agora"' : ''}>
                                        ${textoBotao}
                                        ${podeComprar ? `<img src="./bloodpoints.webp" class="w-5 h-5 pointer-events-none" onerror="this.style.display='none'">` : ''}
                                    </button>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    ${vantagensFeitas.length > 0 ? `
                        <h2 class="text-2xl font-bold mt-16 mb-6 text-highlight">Suas Vantagens Adquiridas</h2>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            ${vantagensFeitas.map(v => `
                                <div class="glass p-4 rounded-lg flex flex-col border border-white/5 relative">
                                    <h3 class="font-bold text-white/80">${v.nome}</h3>
                                    <p class="text-sm text-white/40 mt-1 mb-2">${v.descricao}</p>
                                    ${v.crisUrl ? `<a href="${v.crisUrl}" target="_blank" class="text-xs text-blue-400 hover:text-blue-300 underline mb-1">C.R.I.S.</a>` : ''}
                                    <span class="text-[10px] text-white/20 mt-1 mb-2 align-bottom">Adquirida em: ${new Date(v.dataCompra).toLocaleString()}</span>
                                    ${actions.isMasterView ? `<button class="w-full btn-devolver mt-2 bg-red-900/40 hover:bg-red-900/80 border border-red-500/30 text-white/80 text-xs font-bold py-1.5 rounded transition-colors" data-v='${JSON.stringify({ ...v, descricao: (v.descricao || "").replace(/'/g, "&apos;") })}'>Estornar / Devolver</button>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </main>
            </div>
        `;
        
        UI.container.appendChild(UI.htmlToElement(html));

        document.getElementById('btn-logout').addEventListener('click', actions.onLogout);

        // Bind clicks de compra
        document.querySelectorAll('button[data-id]').forEach(btn => {
            if(!btn.disabled) {
                btn.addEventListener('click', (e) => {
                    const id = e.target.getAttribute('data-id');
                    const vantagem = vantagens.find(v => v.id === id);
                    if(vantagem) actions.onBuy(vantagem);
                });
            }
        });

        // Click Devolver (somente se master view)
        document.querySelectorAll('.btn-devolver').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const v = JSON.parse(e.target.getAttribute('data-v'));
                if(confirm(`Devolver ${v.nome}? Os pontos voltarão para o inventário do jogador.`)) {
                    if (actions.onDevolver) actions.onDevolver(v);
                }
            });
        });
    },

    renderMasterDashboard: (jogadores, vantagens, actions) => {
        UI.clear();
        
        const html = `
            <div class="w-full animate-fade-in pb-20">
                <header class="flex justify-between items-center py-6 mb-8 border-b border-mestre-brown/30">
                    <div class="flex items-center gap-5">
                        <img src="./rock2.png" alt="Logo" class="w-14 h-14 drop-shadow-xl hidden md:block" onerror="this.style.display='none'">
                        <div>
                            <h1 class="text-3xl font-bold uppercase tracking-widest text-mestre-orange">Painel do Mestre</h1>
                            <p class="text-white/50 text-sm mt-1">Gerenciamento de Campanha</p>
                        </div>
                    </div>
                    <button id="btn-logout-mestre" class="text-white/50 hover:text-white uppercase text-sm p-2">Sair</button>
                </header>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <!-- Gerenciamento Jogadores -->
                    <div class="lg:col-span-12 xl:col-span-5">
                        <h2 class="text-xl font-bold mb-4 text-white/80 flex items-center gap-2">Jogadores e Sangue <span class="bg-red-600 w-3 h-3 rounded-full inline-block"></span></h2>
                        <div class="flex flex-col gap-4">
                            ${jogadores.length === 0 ? '<p class="text-white/30">Nenhum jogador encontrado.</p>' : ''}
                            ${jogadores.map(j => `
                                <div class="card !p-4 flex flex-col justify-between">
                                    <div class="flex items-center justify-between">
                                        <div>
                                            <h3 class="font-bold text-lg text-white">${j.codinome}</h3>
                                            <p class="text-xs text-white/40">${playerNames[j.codinome] || "Jogador"} - ID: ${j.id}</p>
                                        </div>
                                        <button class="btn-view-player w-8 h-8 rounded bg-blue-600/30 hover:bg-blue-600/60 flex items-center justify-center font-bold text-blue-200 transition-colors" data-id="${j.id}" title="Ver Lojinha">&#128065;</button>
                                    </div>
                                    <div class="flex items-center gap-3 mt-4 self-end">
                                        <button class="btn-decrease w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold text-white transition-colors" data-id="${j.id}" data-current="${j.pontosDeSangue}">-</button>
                                        <input type="number" id="pts-${j.id}" class="w-16 bg-black/50 border border-white/20 rounded pl-2 py-1 text-center font-bold text-mestre-orange pointer-events-none" value="${j.pontosDeSangue}" readonly />
                                        <button class="btn-increase w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold text-white transition-colors" data-id="${j.id}" data-current="${j.pontosDeSangue}">+</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Gerenciamento Vantagens -->
                    <div class="lg:col-span-12 xl:col-span-7">
                        <h2 class="text-xl font-bold mb-4 text-white/80">Catálogo de Vantagens (Global)</h2>
                        
                        <div class="card mb-6 mb-8 border-white/10 !bg-black/20">
                            <h3 class="font-bold text-sm text-mestre-orange mb-3 uppercase tracking-wider">Criar Nova Vantagem</h3>
                            <form id="form-vantagem" class="space-y-4">
                                <div>
                                    <div id="custom-owner-select" class="relative select-none">
                                        <button type="button" id="v-owner-btn"
                                            class="input-field !py-2 !text-sm flex justify-between items-center w-full text-left"
                                            data-value="">
                                            <span id="v-owner-label" class="text-white/50">Atribuir a um Jogador...</span>
                                            <svg class="w-4 h-4 text-white/40 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                                        </button>
                                        <input type="hidden" id="v-ownerId" required>
                                        <ul id="v-owner-list" class="hidden absolute z-50 w-full mt-1 rounded-lg border border-white/20 overflow-hidden shadow-2xl"
                                            style="background:#0d0d0d;">
                                            <li class="px-3 py-2 text-white/40 text-sm cursor-default italic">Selecione um jogador...</li>
                                            ${jogadores.map(j => `
                                                <li class="px-3 py-2 text-sm text-white hover:bg-white/10 cursor-pointer transition-colors" data-id="${j.id}" data-label="${j.codinome}">${j.codinome}</li>
                                            `).join('')}
                                        </ul>
                                    </div>
                                </div>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input id="v-nome" class="input-field !py-2 !text-sm" placeholder="Nome" required />
                                    <input id="v-tipo" class="input-field !py-2 !text-sm" placeholder="Tipo (Passiva, Ação...)" required />
                                </div>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input type="text" id="v-pre" class="input-field !py-2 !text-sm flex-grow" placeholder="Pré-Requisito (Opcional)" />
                                    <input type="url" id="v-cris" class="input-field !py-2 !text-sm" placeholder="URL C.R.I.S. (Opcional)" />
                                </div>
                                <textarea id="v-desc" class="input-field !py-2 !text-sm" placeholder="Descrição da vantagem..." rows="2" required></textarea>
                                <div class="flex items-center gap-4">
                                    <input type="number" id="v-custo" min="1" class="input-field !py-2 !text-sm w-32" placeholder="Custo" required />
                                    <input type="hidden" id="v-edit-id" value="" />
                                    <button type="submit" id="btn-submit-v" class="btn-primary flex-1 py-2 font-bold rounded">Gravar no Banco</button>
                                    <button type="button" id="btn-cancel-v" class="hidden text-white/50 hover:text-white px-2">Cancelar</button>
                                </div>
                            </form>
                        </div>

                        <div class="space-y-10">
                            ${jogadores.map(j => {
                                const jVantagens = vantagens.filter(v => v.ownerId === j.id);
                                const cardsHtml = jVantagens.length === 0
                                    ? `<p class="text-white/30 italic py-4 px-2">* Nenhuma vantagem criada para este personagem ainda.</p>`
                                    : `<div class="relative group/row">
                                        <button class="scroll-left-btn absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center bg-black/70 hover:bg-black rounded-full text-white/60 hover:text-white transition-all opacity-0 group-hover/row:opacity-100 -translate-x-2 group-hover/row:translate-x-1 border border-white/10" data-row="${j.id}">‹</button>
                                        <div id="row-${j.id}" class="flex gap-4 overflow-x-auto pb-3 px-1 scroll-smooth" style="scrollbar-width:none; -ms-overflow-style:none;">
                                            ${jVantagens.map(v => `
                                                <div class="flex-shrink-0 w-56 card !p-4 flex flex-col justify-between border-white/10 hover:border-mestre-orange/40 transition-colors" style="min-height:160px;">
                                                    <div>
                                                        <div class="flex justify-between items-start gap-1 mb-1">
                                                            <h4 class="font-bold text-white text-sm leading-tight">${v.nome}</h4>
                                                            <span class="text-[10px] bg-white/10 px-1.5 py-0.5 rounded whitespace-nowrap flex-shrink-0">${v.tipo}</span>
                                                        </div>
                                                        <p class="text-[11px] text-white/40 mt-1 line-clamp-3">${v.descricao || ''}</p>
                                                        ${v.preRequisito ? `<p class="text-[10px] text-mestre-orange/70 mt-1 italic">Pré: ${v.preRequisito}</p>` : ''}
                                                        ${v.crisUrl ? `<a href="${v.crisUrl}" target="_blank" class="text-[10px] text-blue-400 hover:text-blue-300 underline mt-1 inline-block">C.R.I.S.</a>` : ''}
                                                    </div>
                                                    <div class="flex justify-between items-center mt-3 pt-2 border-t border-white/10">
                                                        <span class="text-xs font-bold text-mestre-orange flex items-center gap-1">${v.custo} <img src="./bloodpoints.webp" class="w-3 h-3"></span>
                                                        <div class="flex gap-2 items-center">
                                                            <button class="text-base toggle-lock-vantagem transition-opacity hover:opacity-70" data-id="${v.id}" data-locked="${Boolean(v.isLocked)}" title="${v.isLocked ? 'Destravar' : 'Travar'}">${v.isLocked ? '🔒' : '🔓'}</button>
                                                            <button class="text-[10px] text-blue-400 hover:text-blue-300 font-bold uppercase edit-vantagem transition-colors" data-v='${JSON.stringify({ ...v, descricao: (v.descricao || "").replace(/'/g, "&apos;"), preRequisito: (v.preRequisito||'').replace(/'/g, "&apos;") })}'>✏</button>
                                                            <button class="text-[10px] text-red-500 hover:text-red-400 font-bold uppercase delete-vantagem transition-colors" data-id="${v.id}">✕</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            `).join('')}
                                        </div>
                                        <button class="scroll-right-btn absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center bg-black/70 hover:bg-black rounded-full text-white/60 hover:text-white transition-all opacity-0 group-hover/row:opacity-100 translate-x-2 group-hover/row:-translate-x-1 border border-white/10" data-row="${j.id}">›</button>
                                    </div>`;
                                return `
                                    <div>
                                        <div class="flex items-center gap-3 mb-3">
                                            <span class="w-2 h-2 rounded-full bg-mestre-orange inline-block"></span>
                                            <h3 class="text-sm font-bold uppercase tracking-widest text-mestre-orange">${j.codinome}</h3>
                                            ${jVantagens.length > 0 ? `<span class="text-xs text-white/30">${jVantagens.length} vantagem${jVantagens.length > 1 ? 's' : ''}</span>` : ''}
                                        </div>
                                        ${cardsHtml}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        UI.container.appendChild(UI.htmlToElement(html));

        document.getElementById('btn-logout-mestre').addEventListener('click', actions.onLogout);

        // Events de pontos (+) e (-)
        const handlePointChange = (e, isIncrease) => {
           const id = e.target.getAttribute('data-id');
           const current = parseInt(e.target.getAttribute('data-current')) || 0;
           const changeAmount = isIncrease ? 1 : (current > 0 ? -1 : 0);
           
           if(changeAmount !== 0) {
               // Update no DOM temporário para feedback instantaneo, depois chama a action
               e.target.parentNode.querySelector('input').value = current + changeAmount;
               actions.onUpdatePoints(id, current + changeAmount);
           }
        };
        document.querySelectorAll('.btn-decrease').forEach(b => b.addEventListener('click', e => handlePointChange(e, false)));
        document.querySelectorAll('.btn-increase').forEach(b => b.addEventListener('click', e => handlePointChange(e, true)));

        // Create / Edit Vantagem Form
        document.getElementById('form-vantagem').addEventListener('submit', (e) => {
            e.preventDefault();
            const editId = document.getElementById('v-edit-id').value;
            const payload = {
                ownerId: document.getElementById('v-ownerId').value,
                nome: document.getElementById('v-nome').value.trim(),
                tipo: document.getElementById('v-tipo').value.trim(),
                crisUrl: document.getElementById('v-cris').value.trim(),
                preRequisito: document.getElementById('v-pre').value.trim(),
                descricao: document.getElementById('v-desc').value.trim(),
                custo: parseInt(document.getElementById('v-custo').value)
            };
            
            if (editId) {
                actions.onEditVantagem(editId, payload);
            } else {
                actions.onCreateVantagem(payload);
            }
        });
        
        document.getElementById('btn-cancel-v').addEventListener('click', (e) => {
            document.getElementById('form-vantagem').reset();
            document.getElementById('v-edit-id').value = "";
            document.getElementById('v-ownerId').value = "";
            document.getElementById('v-owner-label').textContent = "Atribuir a um Jogador...";
            document.getElementById('v-owner-label').className = 'text-white/50';
            document.getElementById('btn-submit-v').innerText = "Gravar no Banco";
            e.target.classList.add('hidden');
        });

        // Custom Dropdown Logic
        const ownerBtn = document.getElementById('v-owner-btn');
        const ownerList = document.getElementById('v-owner-list');
        const ownerLabel = document.getElementById('v-owner-label');
        const ownerInput = document.getElementById('v-ownerId');

        ownerBtn.addEventListener('click', () => {
            ownerList.classList.toggle('hidden');
        });

        ownerList.querySelectorAll('li[data-id]').forEach(li => {
            li.addEventListener('click', () => {
                ownerInput.value = li.dataset.id;
                ownerLabel.textContent = li.dataset.label;
                ownerLabel.className = 'text-white';
                ownerList.classList.add('hidden');
            });
        });

        // Fecha ao clicar fora
        document.addEventListener('click', (e) => {
            if (!document.getElementById('custom-owner-select')?.contains(e.target)) {
                ownerList?.classList.add('hidden');
            }
        }, { once: false });

        // Edit Button Populate
        document.querySelectorAll('.edit-vantagem').forEach(b => {
             b.addEventListener('click', e => {
                 const v = JSON.parse(e.target.getAttribute('data-v'));
                 // Popula hidden input e label do custom dropdown
                 document.getElementById('v-ownerId').value = v.ownerId;
                 const matchOption = document.querySelector(`#v-owner-list li[data-id="${v.ownerId}"]`);
                 if (matchOption) {
                     document.getElementById('v-owner-label').textContent = matchOption.dataset.label;
                     document.getElementById('v-owner-label').className = 'text-white';
                 }
                 document.getElementById('v-nome').value = v.nome;
                 document.getElementById('v-tipo').value = v.tipo;
                 document.getElementById('v-cris').value = v.crisUrl || "";
                 document.getElementById('v-pre').value = v.preRequisito || "";
                 document.getElementById('v-desc').value = v.descricao;
                 document.getElementById('v-custo').value = v.custo;
                 document.getElementById('v-edit-id').value = v.id;
                 document.getElementById('btn-submit-v').innerText = "Atualizar Vantagem";
                 document.getElementById('btn-cancel-v').classList.remove('hidden');
                 window.scrollTo({ top: 0, behavior: 'smooth' });
             });
        });

        // Delete Vantagem
        document.querySelectorAll('.delete-vantagem').forEach(b => {
             b.addEventListener('click', e => {
                 if(confirm("Tem certeza que quer apagar essa Vantagem do Catálogo?")) {
                     actions.onDeleteVantagem(e.target.getAttribute('data-id'));
                 }
             });
        });

        // Toggle Lock
        document.querySelectorAll('.toggle-lock-vantagem').forEach(b => {
             b.addEventListener('click', e => {
                 const id = e.currentTarget.getAttribute('data-id');
                 const isLocked = e.currentTarget.getAttribute('data-locked') === 'true';
                 actions.onToggleLock(id, !isLocked);
             });
        });

        // Scroll carrossel por personagem
        document.querySelectorAll('.scroll-left-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const row = document.getElementById('row-' + btn.getAttribute('data-row'));
                if (row) row.scrollBy({ left: -240, behavior: 'smooth' });
            });
        });
        document.querySelectorAll('.scroll-right-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const row = document.getElementById('row-' + btn.getAttribute('data-row'));
                if (row) row.scrollBy({ left: 240, behavior: 'smooth' });
            });
        });
        
        // Enter Player View
        document.querySelectorAll('.btn-view-player').forEach(b => {
             b.addEventListener('click', e => {
                 const id = e.target.getAttribute('data-id');
                 const player = jogadores.find(j => j.id === id);
                 if(player) actions.onViewPlayer(player);
             });
        });
    },

    showConfirmModal: (title, message, onConfirm) => {
        const modalContainer = document.getElementById('modal-container');
        modalContainer.innerHTML = ''; // Clear prev
        
        const modalHtml = `
            <div class="card w-full max-w-md !bg-gray-900 border-white/20 transform scale-95 transition-transform duration-300" id="modal-box">
                <h3 class="text-xl font-bold text-white mb-2">${title}</h3>
                <p class="text-white/70 mb-6">${message}</p>
                <div class="flex justify-end gap-4">
                    <button id="modal-cancel" class="px-4 py-2 text-sm text-white/50 hover:text-white transition-colors">Cancelar</button>
                    <button id="modal-confirm" class="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 rounded font-bold transition-colors">Confirmar</button>
                </div>
            </div>
        `;
        
        modalContainer.appendChild(UI.htmlToElement(modalHtml));
        modalContainer.classList.remove('hidden');
        
        // Timeout para garantir render antes do fade-in
        setTimeout(() => {
            modalContainer.classList.remove('opacity-0');
            document.getElementById('modal-box').classList.remove('scale-95');
        }, 10);

        const closeModal = () => {
             modalContainer.classList.add('opacity-0');
             document.getElementById('modal-box').classList.add('scale-95');
             setTimeout(() => modalContainer.classList.add('hidden'), 300);
        };

        document.getElementById('modal-cancel').addEventListener('click', closeModal);
        document.getElementById('modal-confirm').addEventListener('click', () => {
            closeModal();
            onConfirm();
        });
    },

    showToast: (msg, type = 'info') => {
        const container = document.getElementById('toast-container');
        const bg = type === 'error' ? 'bg-red-600' : (type === 'success' ? 'bg-green-600' : 'bg-gray-800');
        const html = `
            <div class="${bg} text-white px-4 py-3 rounded shadow-lg flex items-center gap-3 animate-fade-in translate-x-4 opacity-0 border border-white/10" style="animation-fill-mode: forwards; animation-name: slideInRight;">
                <span class="text-sm font-medium">${msg}</span>
            </div>
        `;
        
        if (!document.querySelector('style#toast-style')) {
             const style = document.createElement('style');
             style.id = 'toast-style';
             style.innerHTML = `
                @keyframes slideInRight { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
                @keyframes fadeOutRight { from { transform: translateX(0); opacity: 1; } to { transform: translateX(20px); opacity: 0; } }
             `;
             document.head.appendChild(style);
        }

        const el = UI.htmlToElement(html);
        container.appendChild(el);

        setTimeout(() => {
            el.style.animationName = 'fadeOutRight';
            setTimeout(() => el.remove(), 400); 
        }, 3000);
    }
};
