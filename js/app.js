/**
 * JS App Layer
 * Gerencia Estado, Roteamento e Inicialização
 */

const AppState = {
    currentUser: null,
    masterTab: 'vantagens',
    unsubscribeUserListener: null,
    unsubscribeVinculosListener: null,
    unsubscribeJogadoresListener: null
};

window.onload = () => {
    UI.mount();
    App.showLogin();
};

const App = {
    clearListeners: () => {
        if (AppState.unsubscribeUserListener) {
            AppState.unsubscribeUserListener();
            AppState.unsubscribeUserListener = null;
        }
        if (AppState.unsubscribeVinculosListener) {
            AppState.unsubscribeVinculosListener();
            AppState.unsubscribeVinculosListener = null;
        }
        if (AppState.unsubscribeJogadoresListener) {
            AppState.unsubscribeJogadoresListener();
            AppState.unsubscribeJogadoresListener = null;
        }
    },

    showLogin: () => {
        App.clearListeners();
        AppState.currentUser = null;
        AppState.masterTab = 'vantagens';
        UI.setTheme('theme-default');
        
        UI.renderLogin(async (codinome, senha) => {
            if (!codinome || !senha) {
                UI.showToast("Preencha codinome e senha.", "error");
                return;
            }
            try {
                UI.renderLoading("Autenticando na Toca do Coelho...");
                const user = await DB.login(codinome, senha);
                if (user) {
                    App.handleSuccessfulLogin(user, codinome, senha);
                } else {
                    UI.showToast("Codinome ou senha inválidos.", "error");
                    App.showLogin();
                }
            } catch (err) {
                UI.showToast("Erro ao conectar no banco de dados. " + err.message, "error");
                App.showLogin();
            }
        });
    },

    handleSuccessfulLogin: (user, codinome = null, senha = null) => {
        AppState.currentUser = user;
        UI.setTheme(user.theme);
        UI.showToast(`Bem-vindo, ${user.codinome}!`);

        // Pede ao navegador para salvar as credenciais
        if (codinome && senha && window.PasswordCredential) {
            const cred = new PasswordCredential({
                id: codinome,
                password: senha,
                name: user.codinome
            });
            navigator.credentials.store(cred).catch(() => {});
        }

        if (user.role === 'mestre') {
            App.showMasterDashboard();
        } else {
            App.showPlayerDashboard(user);
        }
    },

    showMasterDashboard: async () => {
        App.clearListeners();
        UI.setTheme('theme-mestre');
        UI.renderLoading("Carregando Dados do Mestre...");

        try {
            let latestJogadores = await DB.getJogadores();
            let latestVantagens = await DB.getVantagens();
            let latestVinculos = await DB.getVinculos();
            let hasRenderedOnce = false;

            const renderMaster = () => {
                const scrollY = hasRenderedOnce ? window.scrollY : 0;
                hasRenderedOnce = true;

                UI.renderMasterDashboard(latestJogadores, latestVantagens, latestVinculos, {
                    onLogout: App.showLogin,
                    onSwitchTab: (tab) => {
                        AppState.masterTab = tab;
                        renderMaster();
                    },
                    onUpdatePoints: async (id, points) => {
                        try {
                            await DB.updatePoints(id, points);
                            UI.showToast('Pontos atualizados!');
                        } catch (err) {
                            UI.showToast("Erro ao atualizar pontos: " + err.message, "error");
                        }
                    },
                    onUpdatePlayerImage: async (id, imagemUrl) => {
                        try {
                            await DB.updatePlayerImage(id, imagemUrl);
                            UI.showToast('Imagem do personagem atualizada!', 'success');
                        } catch (err) {
                            UI.showToast("Erro ao salvar imagem: " + err.message, "error");
                        }
                    },
                    onViewPlayer: (player) => {
                        App.showPlayerDashboard(player, true);
                    },
                    onCreateVantagem: async (v) => {
                        try {
                            await DB.addVantagem(v);
                            UI.showToast('Nova vantagem criada!', 'success');
                            latestVantagens = await DB.getVantagens();
                            renderMaster();
                        } catch (err) {
                            UI.showToast("Erro ao criar vantagem: " + err.message, "error");
                        }
                    },
                    onEditVantagem: async (id, v) => {
                        try {
                            await DB.editVantagem(id, v);
                            UI.showToast('Vantagem alterada!', 'success');
                            latestVantagens = await DB.getVantagens();
                            renderMaster();
                        } catch (err) {
                            UI.showToast("Erro ao editar vantagem: " + err.message, "error");
                        }
                    },
                    onDeleteVantagem: async (id) => {
                        try {
                            await DB.deleteVantagem(id);
                            UI.showToast('Vantagem excluída!');
                            latestVantagens = await DB.getVantagens();
                            renderMaster();
                        } catch (err) {
                            UI.showToast("Erro ao excluir vantagem: " + err.message, "error");
                        }
                    },
                    onToggleLock: async (id, isLocked) => {
                        try {
                            await DB.toggleLockVantagem(id, isLocked);
                            UI.showToast(isLocked ? 'Vantagem trancada!' : 'Vantagem destrancada!');
                            latestVantagens = await DB.getVantagens();
                            renderMaster();
                        } catch (err) {
                            UI.showToast("Erro ao alterar bloqueio: " + err.message, "error");
                        }
                    },
                    onCreateVinculo: async (v) => {
                        try {
                            await DB.addVinculo(v);
                            UI.showToast('Vínculo criado!', 'success');
                        } catch (err) {
                            UI.showToast("Erro ao criar vínculo: " + err.message, "error");
                        }
                    },
                    onEditVinculo: async (id, updates) => {
                        try {
                            await DB.editVinculo(id, updates);
                            UI.showToast('Vínculo atualizado!', 'success');
                        } catch (err) {
                            UI.showToast("Erro ao editar vínculo: " + err.message, "error");
                        }
                    },
                    onUpdateVinculo: async (id, updates) => {
                        try {
                            await DB.updateVinculoStatus(id, updates);
                        } catch (err) {
                            UI.showToast("Erro ao atualizar vínculo: " + err.message, "error");
                        }
                    },
                    onDeleteVinculo: async (id) => {
                        try {
                            await DB.deleteVinculo(id);
                            UI.showToast('Vínculo excluído!');
                        } catch (err) {
                            UI.showToast("Erro ao excluir vínculo: " + err.message, "error");
                        }
                    }
                }, AppState.masterTab);

                if (scrollY > 0) {
                    window.scrollTo(0, scrollY);
                }
            };

            renderMaster();

            AppState.unsubscribeJogadoresListener = DB.listenJogadores((jogadores) => {
                latestJogadores = jogadores;
                renderMaster();
            });

            AppState.unsubscribeVinculosListener = DB.listenVinculos((vinculos) => {
                latestVinculos = vinculos;
                renderMaster();
            });
        } catch (err) {
            UI.showToast("Erro ao carregar dashboard: " + err.message, "error");
        }
    },

    showPlayerDashboard: async (initialUser, isMasterView = false) => {
        App.clearListeners();
        UI.setTheme(initialUser.theme || 'theme-default');
        UI.renderLoading("Entrando na Toca...");

        try {
            const targetUserId = initialUser.id;
            let latestVantagens = await DB.getVantagens(targetUserId);
            let latestJogadores = await DB.getJogadores();
            let latestVinculos = await DB.getVinculos();
            let latestUser = initialUser;
            let hasRenderedOnce = false;

            const renderPlayer = () => {
                if (!latestUser) return;
                const scrollY = hasRenderedOnce ? window.scrollY : 0;
                hasRenderedOnce = true;

                UI.renderPlayerDashboard(latestUser, latestVantagens, latestVinculos, latestJogadores, {
                    isMasterView,
                    onLogout: isMasterView ? App.showMasterDashboard : App.showLogin,
                    onUpdateVinculo: async (id, updates) => {
                        try {
                            await DB.updateVinculoStatus(id, updates);
                        } catch (e) {
                            UI.showToast("Erro ao atualizar vínculo: " + e.message, "error");
                        }
                    },
                    onBuy: (vantagem) => {
                        UI.showConfirmModal(
                            `Confirmar Compra`,
                            `Você tem certeza que deseja comprar [${vantagem.nome}] por ${vantagem.custo} Pontos de Sangue?`,
                            async () => {
                                try {
                                    await DB.comprarVantagem(latestUser.id, latestUser.pontosDeSangue, latestUser.vantagens, vantagem);
                                    UI.showToast(`${vantagem.nome} comprada com sucesso!`, "success");
                                    latestVantagens = await DB.getVantagens(targetUserId);
                                    renderPlayer();
                                } catch(e) {
                                    UI.showToast(e.message, "error");
                                }
                            }
                        );
                    },
                    onDevolver: async (vantagem) => {
                        try {
                            UI.renderLoading("Processando devolução...");
                            await DB.devolverVantagem(latestUser.id, latestUser.pontosDeSangue, latestUser.vantagens, vantagem);
                            UI.showToast(`O valor de ${vantagem.nome} foi reembolsado e devolvido!`, "success");
                            latestVantagens = await DB.getVantagens(targetUserId);
                            renderPlayer();
                        } catch (e) {
                            UI.showToast(e.message, "error");
                        }
                    }
                });

                if (scrollY > 0) {
                    window.scrollTo(0, scrollY);
                }
            };

            AppState.unsubscribeUserListener = DB.listenUser(targetUserId, (realtimeUser) => {
                latestUser = realtimeUser;
                if (!isMasterView) AppState.currentUser = realtimeUser;
                renderPlayer();
            });

            AppState.unsubscribeVinculosListener = DB.listenVinculos((vinculos) => {
                latestVinculos = vinculos;
                renderPlayer();
            });

            AppState.unsubscribeJogadoresListener = DB.listenJogadores((jogadores) => {
                latestJogadores = jogadores;
                renderPlayer();
            });

        } catch (err) {
            UI.showToast("Erro ao carregar o seu perfil: " + err.message, "error");
        }
    }
};
