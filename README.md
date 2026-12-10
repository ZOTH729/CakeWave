# CakeWave

Protótipo de uma DAW com interface inspirada no fluxo de trabalho do FL Studio.

## Funcionalidades atuais

- Teclado de piano virtual e entrada pelo teclado físico.
- Motor de áudio Web Audio API com vozes independentes e polifonia.
- Piano Roll com grade de quatro compassos e notas entre C3 e C5.
- Criação de notas, seleção, movimentação, redimensionamento e exclusão.
- Snap configurável, duração inicial e zoom.
- Reprodução e parada da sequência do Piano Roll, respeitando BPM, posição, duração, pitch e velocity.
- Agendamento das notas usando o relógio de áudio (`AudioContext.currentTime`).

## Limitações conhecidas

- O timbre do piano ainda é síntese harmônica provisória, não gravações reais.
- O Piano Roll ainda não tem edição interativa de velocity.
- Não há Playlist, Mixer, persistência de projetos ou importação MIDI.
- A sequência atual reproduz o conteúdo de um padrão de quatro compassos, sem loop.

## Executar localmente

O projeto usa JavaScript ES Modules. Execute por um servidor HTTP local, não abra o arquivo via `file://`.

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`.

## Estrutura

- `src/audio/`: contexto de áudio e gerenciamento de vozes.
- `src/instruments/piano/`: instrumento Piano.
- `src/piano-roll/`: grade e edição de notas.
- `src/music/`: sequenciador.
- `src/main.js`: integração da interface.
- `styles/`: estilos.

Consulte [docs/TECHNICAL_DOSSIER.md](docs/TECHNICAL_DOSSIER.md) para a arquitetura planejada.
