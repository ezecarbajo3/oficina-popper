# Oficina Popper

Oficina animada de Numismática Popper: muestra en vivo qué está haciendo cada agente.

Se ve en https://ezecarbajo3.github.io/oficina-popper/

- `gente.js`: quiénes trabajan, sus roles y horarios. Para sumar a alguien se empieza por acá.
- `edificio.js`: la planta y los muebles.
- `ciudad.js`: la torre, los edificios de alrededor, la costa y el mar.
- `personajes.js`: el dibujo de cada uno y lo que llevan en la mano.
- `acciones.js`: lo que hacen cuando están libres.
- `oficina.js`: movimiento, cámara, luces y lectura del estado.
- `mirando.js`: el contador de gente mirando. No guarda datos de nadie.
- `versiona.py`: correrlo antes de cada push, así nadie queda viendo una versión vieja.
- `estado.py`: con esto avisa cada agente. Escribe `estado.json` en la rama `estado`.

La página es pública: en los avisos nunca van clientes, mensajes, montos ni costos.
