# CakeWave

Protótipo de uma estação de trabalho de áudio digital (DAW) com interface inspirada no fluxo de trabalho do FL Studio.

## Estado atual

- Motor de áudio Web Audio API com inicialização após interação.
- Vozes independentes, polifonia e note-on/note-off.
- Teclado virtual de uma oitava, mouse e teclado físico.
- Piano Roll inicial com 25 alturas (C3 a C5), quatro compassos e grade de 1/16.
- Ferramentas Draw, Paint e Select.
- Criação, movimentação, redimensionamento e exclusão de notas.
- Snap configurável, duração inicial, zoom e painel visual de velocity.

O Piano Roll ainda edita os eventos visualmente. A reprodução da sequência, edição individual de velocity, ferramenta Slice, Playlist e Mixer ainda não foram implementados. Os controles de transporte e BPM aparecem como referência visual e permanecem desativados nesta etapa.

O timbre do instrumento continua sendo gerado por síntese harmônica provisória, não por gravações reais de piano.

## Executar localmente

Como o projeto usa JavaScript ES Modules, execute por um servidor HTTP local. Não abra o `index.html` diretamente via `file://`.

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`.

## Estrutura

- `src/audio/`: contexto de áudio e gerenciamento de vozes.
- `src/instruments/piano/`: instrumento Piano.
- `src/piano-roll/`: grade e edição de eventos MIDI.
- `src/main.js`: integração da interface.
- `styles/`: estilos da DAW.

Consulte [docs/TECHNICAL_DOSSIER.md](docs/TECHNICAL_DOSSIER.md) para a arquitetura planejada.
