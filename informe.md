# Informe del Trabajo Final Integrador

## Datos generales

**Curso:** Desarrollo de Aplicaciones Web con Inteligencia Artificial  
**Trabajo:** Trabajo Final Integrador  
**Proyecto:** PresuFacil  
**Tipo de aplicacion:** Generador de presupuestos para emprendedores y profesionales independientes  
**Estado:** En proceso de definicion y desarrollo  

## 1. Presentacion del proyecto

PresuFacil es una aplicacion web pensada para ayudar a emprendedores, trabajadores independientes y pequenos prestadores de servicios a crear presupuestos claros, ordenados y faciles de compartir con sus clientes.

La propuesta surge a partir de una necesidad frecuente: muchas personas que venden productos o servicios realizan presupuestos de manera manual, usando mensajes, planillas simples o notas sueltas. Esto puede producir errores de calculo, perdida de informacion, dificultad para mantener un criterio de precios y presupuestos poco profesionales.

El objetivo del proyecto es construir una herramienta simple y funcional que permita cargar los datos de un cliente, agregar productos o servicios, calcular automaticamente costos, margenes, descuentos y totales, y generar una version final del presupuesto lista para copiar, imprimir o compartir.

## 2. Problema identificado

Muchos emprendimientos y profesionales independientes no cuentan con una herramienta sencilla para presupuestar sus trabajos. En etapas iniciales, es comun resolver esta tarea con calculos manuales, mensajes informales o archivos dispersos.

Esta forma de trabajo presenta varios inconvenientes:

- errores al calcular subtotales, descuentos o totales finales;
- dificultad para saber si el precio incluye una ganancia adecuada;
- falta de registro historico de presupuestos realizados;
- presupuestos poco claros para el cliente;
- perdida de tiempo al repetir informacion en cada nueva cotizacion.

El problema central que busca resolver PresuFacil es la organizacion y automatizacion del proceso de armado de presupuestos.

## 3. Usuarios destinatarios

Los usuarios principales de la aplicacion son:

- emprendedores que venden productos o servicios;
- profesionales independientes;
- freelancers;
- pequenos comercios;
- artesanos;
- tecnicos o prestadores de servicios;
- personas que necesitan cotizar trabajos sin utilizar un sistema complejo.

El perfil de usuario esperado es una persona que necesita una herramienta practica, rapida y facil de usar, sin requerir conocimientos contables o administrativos avanzados.

## 4. Objetivo de la solucion

El objetivo de PresuFacil es permitir que el usuario cree presupuestos profesionales de manera simple, reduciendo errores de calculo y mejorando la presentacion de la informacion enviada al cliente.

La aplicacion debera permitir:

- cargar datos basicos del presupuesto;
- agregar productos o servicios con cantidad y precio;
- calcular automaticamente subtotales y totales;
- aplicar descuentos o recargos;
- visualizar un resumen claro;
- generar un presupuesto final listo para compartir;
- guardar los presupuestos creados para consultarlos posteriormente.

## 5. Alcance inicial

Para mantener el proyecto viable, la primera version se enfocara en un flujo principal completo: crear, calcular, visualizar y guardar un presupuesto.

### Funcionalidades imprescindibles

- Crear un nuevo presupuesto.
- Cargar datos del cliente.
- Agregar items de productos o servicios.
- Calcular subtotal por item.
- Calcular subtotal general.
- Aplicar descuento general.
- Aplicar recargo o impuesto opcional.
- Calcular total final.
- Generar una vista final del presupuesto.
- Guardar presupuestos.
- Consultar presupuestos guardados.

### Funcionalidades deseables

- Exportar o imprimir el presupuesto.
- Copiar un texto resumido para enviar por WhatsApp o email.
- Duplicar un presupuesto anterior.
- Marcar presupuestos como borrador, enviado, aceptado o rechazado.
- Generar automaticamente una fecha de vencimiento.
- Mostrar estadisticas simples de presupuestos generados.

## 6. Logica de negocio prevista

La aplicacion incluira reglas y calculos relacionados con el armado de presupuestos:

- cada item tendra descripcion, cantidad y precio unitario;
- el subtotal de cada item se calculara multiplicando cantidad por precio unitario;
- el subtotal general sera la suma de todos los items;
- el descuento se aplicara sobre el subtotal general;
- el recargo o impuesto se aplicara luego del descuento;
- el total final se calculara automaticamente;
- el presupuesto podra tener una fecha de emision y una fecha de vencimiento;
- los presupuestos podran tener estados para facilitar su seguimiento.

Estas reglas permiten que la aplicacion no sea solamente un formulario, sino una herramienta con comportamiento propio y utilidad concreta.

## 7. Manejo de datos

Para el manejo de datos se utilizara un proyecto creado desde cero en Supabase Cloud. Esta decision permite trabajar con una base de datos en la nube, mantener los presupuestos disponibles de manera persistente y preparar la aplicacion para un despliegue real.

Datos principales previstos:

- presupuestos;
- clientes;
- items de cada presupuesto;
- totales calculados;
- estado del presupuesto;
- fecha de creacion;
- fecha de vencimiento.

El esquema definitivo de tablas, campos y relaciones se ira ajustando durante la etapa de implementacion.

## 8. Integracion o automatizacion prevista

La automatizacion principal de la aplicacion sera la generacion automatica del presupuesto final a partir de los datos cargados por el usuario.

Automatizaciones previstas:

- numeracion automatica de presupuestos;
- calculo automatico de subtotales y total final;
- generacion automatica de fecha de vencimiento;
- generacion de un texto resumen para enviar al cliente;
- persistencia automatica de presupuestos en Supabase Cloud.

Estas automatizaciones aportan valor porque reducen tareas repetitivas y disminuyen el riesgo de errores manuales.

## 9. Interfaz web prevista

La aplicacion tendra una interfaz navegable y clara, orientada a usuarios que necesitan resolver una tarea concreta con rapidez.

Antes de desarrollar la aplicacion final, se realizara un prototipo navegable con HTML, CSS y JavaScript. Este prototipo servira para validar la estructura de pantallas, el flujo principal y la experiencia de uso antes de avanzar con la implementacion en Next.js.

El prototipo navegable fue creado en la carpeta `prototipo`. Incluye una primera version funcional de la experiencia, con navegacion entre secciones, formulario de presupuesto, carga de items, calculo automatico de totales, vista final del presupuesto y listado de presupuestos guardados.

Luego del prototipo se inicio la implementacion del producto final en Next.js. La primera version de la aplicacion mantiene el flujo validado en el prototipo: panel principal, editor de presupuesto, calculos automaticos, vista final, guardado y listado de presupuestos.

Pantallas o secciones previstas:

- panel principal con resumen de presupuestos;
- formulario de creacion o edicion de presupuesto;
- tabla/listado de items;
- resumen de calculos;
- vista final del presupuesto;
- listado de presupuestos guardados.

El diseno debera ser responsive, legible y simple, priorizando la claridad de la informacion y la facilidad de uso.

## 10. Uso de inteligencia artificial durante el desarrollo

La inteligencia artificial se utilizara como asistente durante distintas etapas del proyecto:

- analisis del enunciado del trabajo final;
- definicion de ideas posibles;
- seleccion y ajuste del alcance del proyecto;
- redaccion inicial de la documentacion;
- asistencia en la implementacion de la interfaz;
- revision de la logica de calculos;
- deteccion y correccion de errores;
- mejora de textos visibles para el usuario;
- preparacion de la memoria final y defensa.

Registro inicial de uso:

- se utilizo IA para analizar el enunciado del trabajo final;
- se utilizaron propuestas generadas con IA para comparar ideas de proyecto;
- se selecciono el generador de presupuestos como idea final;
- se utilizo IA para redactar la primera version del informe;
- se utilizo IA para generar el prototipo navegable inicial en HTML, CSS y JavaScript.

Esta seccion debera actualizarse durante todo el desarrollo para registrar prompts relevantes, decisiones tomadas, errores corregidos y limites encontrados.

El uso de IA no reemplaza la toma de decisiones del estudiante. Se utilizara como herramienta de apoyo para acelerar el desarrollo, comparar alternativas y mejorar la calidad del producto.

## 11. Tecnologias previstas

Para el desarrollo del producto final se utilizaran las siguientes tecnologias principales:

- Next.js;
- Supabase Cloud;
- Vercel para despliegue.

Ademas, se realizara una etapa previa de prototipado navegable con HTML, CSS y JavaScript para validar la interfaz y el flujo principal antes de implementar la version final.

La implementacion inicial ya cuenta con una estructura Next.js, componentes de interfaz, logica de calculo separada, servicio de persistencia y archivo SQL inicial para crear la tabla de presupuestos en Supabase.

## 12. Despliegue previsto

La aplicacion se desplegara en Vercel. El objetivo es contar con un enlace publico accesible para la entrega y la defensa final.
