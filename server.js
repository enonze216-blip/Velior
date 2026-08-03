const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const { MercadoPagoConfig, Preference } = require('mercadopago');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. Configuración de tu token de Mercado Pago
const client = new MercadoPagoConfig({ 
    accessToken: 'TEST-7470558460782623-080219-604c235bc27b416c894b20947cef0143-3585723952' 
});

// 2. Configuración del transportador de correos (Nodemailer)
// Reemplaza con tu correo y tu contraseña de aplicación de correo
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'veliorjoyeria1@gmail.com', // <--- PON TU CORREO AQUÍ
        pass: 'ovac hdda hbsp slfp' // <--- PON TU CONTRASEÑA DE APLICACIÓN DE GMAIL AQUÍ
    }
});

app.post('/crear-pago', async (req, res) => {
    try {
        const datosPedido = req.body;
        console.log("Nuevo pedido recibido:", datosPedido);

        const preference = new Preference(client);
        
        const resultado = await preference.create({
            body: {
                items: [
                    {
                        title: `${datosPedido.producto} (Ref: ${datosPedido.referencia_producto})`,
                        quantity: 1,
                        unit_price: parseFloat(datosPedido.precio)
                    }
                ],
                payer: {
                    email: datosPedido.correo,
                    phone: {
                        number: datosPedido.telefono
                    }
                },
                shipments: {
                    receiver_address: {
                        street_name: datosPedido.direccion,
                        city_name: datosPedido.municipio,
                        state_name: datosPedido.departamento,
                        zip_code: "000000"
                    }
                },
                back_urls: {
                    success: "https://sites.google.com/view/velior",
                    failure: "https://sites.google.com/view/velior",
                    pending: "https://sites.google.com/view/velior"
                },
                auto_return: "approved",
            }
        });

        const linkDePago = resultado.init_point; 

        // Enviar correo automático con Nodemailer
        const mailOptions = {
            from: 'veliorjoyeria1@gmail.com',
            to: 'veliorjoyeria1@gmail.com', // Tu correo
            subject: `✨ ¡Nuevo Pedido en Velior! - ${datosPedido.producto}`,
            text: `
                ¡Hola! Tienes un nuevo pedido en Velior:

                - Producto: ${datosPedido.producto} (Ref: ${datosPedido.referencia_producto})
                - Precio: $${datosPedido.precio} COP
                - Correo: ${datosPedido.correo}
                - Teléfono: ${datosPedido.telefono}
                - Dirección: ${datosPedido.direccion}, ${datosPedido.municipio} (${datosPedido.departamento})
                - Referencia de envío: ${datosPedido.referencia_envio}

                Link de pago generado: ${linkDePago}
            `
        };

        transporter.sendMail(mailOptions, (error) => {
            if (error) console.error("Error enviando correo:", error);
        });

        // REDIRECCIÓN DIRECTA: En vez de JSON, mandamos al cliente directamente a Mercado Pago
        res.redirect(linkDePago);

    } catch (error) {
        console.error("Error al procesar el pago:", error);
        res.status(500).send("Hubo un error al procesar tu pedido.");
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor de Velior corriendo en http://localhost:${PORT}`);
});
