const nodeMailer = require('nodemailer')


const transport = nodeMailer.createTransport({
    service:'gmail',
    auth:{
        user:process.env.NODE_CODE_SENDINGEMAIL_ADDRESS,
        pass:process.env.NODE_CODE_SENDINGEMAIL_PASSWORD
    }
})

module.exports = transport