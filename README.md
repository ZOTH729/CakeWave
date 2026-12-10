# CakeWave

Protótipo de um ambiente de composição musical focado inicialmente em piano.

## Estado atual

A primeira implementação valida o motor de áudio:
- Web Audio API com inicialização após interação do usuário.
- Vozes independentes para tocar notas simultâneas.
- Note-on e note-off.
- Controle de velocity por voz.
- Limite inicial de 32 vozes.
- Teclado de uma oitava para testes, com mouse e teclado físico.
- Cache de buffers de áudio.

O timbre atual é gerado por síntese harmônica e serve somente como instrumento provisório de desenvolvimento. Ainda não é um piano sampleado. A próxima etapa é integrar um banco de samples com licença compatível.

## Executar localmente

Como o projeto usa JavaScript ES Modules, execute por um servidor HTTP local. Não abra o `index.html` diretamente via `file://`.

Com Python 3:

```bash
python3 -m http.server 8000
```

Abra:

```text
http://localhost:8000
```

## Estrutura

- `src/audio/`: contexto de áudio, carregamento de samples e gerenciamento de vozes.
- `src/instruments/piano/`: instrumento Piano.
- `src/main.js`: integração da interface de teste.
- `styles/`: estilos da interface.

## Documentação

Consulte [docs/TECHNICAL_DOSSIER.md](docs/TECHNICAL_DOSSIER.md) para a arquitetura e o escopo planejado.
