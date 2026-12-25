/**
    farazsms sms gateway
    Author : Raychat
**/

const axios = require('axios');

const BASE_URL = 'https://api.farazsms.com';

/**
  @param {string || object} auth
  @returns {string}
**/
const getApiKey = (auth) => {
    if (auth && typeof auth === 'object') {
        return auth.api_key || auth.apiKey || auth['Api-Key'];
    }
    return auth;
}

/**
  @param {string || object} auth
  @returns {object}
**/
const getHeaders = (auth) => {
    return {
        'Api-Key': getApiKey(auth),
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };
}

/** 
  @param {string || object} auth
  @param {string} message
  @param {string} sender
  @param {string || array} receptor
  @param {function} callback
**/

const sendSms = (auth, message, sender, receptor, callback) => {
    const recipients = Array.isArray(receptor) ? receptor : [receptor];

    axios({
            method: 'post',
            url: `${BASE_URL}/ws/v1/sms/simple`,
            data: {
                text: message,
                recipients: recipients,
                line_number: sender,
                number_format: 'english'
            },
            headers: getHeaders(auth)
        })
        .then((result) => {
            let data = result.data;

            if (data && data.status === 'success') {
                callback({ status: 200, result: 'successfully sent message' })
            } else {
                callback({ status: 401, result: 'error in sending...' })
            }
        })
        .catch(err => {
            callback('Error in getting and passing data')
        })
}

/** 
  @param {string || object} auth
  @param {function} callback
**/

const getInfo = (auth, callback) => {
    axios({
            method: 'get',
            url: `${BASE_URL}/ws/v1/account/balance`,
            headers: getHeaders(auth)
        })
        .then((result) => {
            let data = result.data;

            if (data && data.status === 'success' && data.data) {
                let value = data.data.balanceAmount;
                callback({ status: 200, 'result': `${value} تومان` })
            } else {
                callback({ status: 401, result: 'error in getting data successfully' })
            }
        })
        .catch((err) => {
            callback('Error in getting and passing data')
        })
}

module.exports = {
    sendSms,
    getInfo
}
