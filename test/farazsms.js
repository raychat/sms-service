const chai = require('chai');
const expect = chai.expect;
const axios = require('axios');
const farazsms = require('../gateways/farazsms');

const API_KEY = 'TEST_API_KEY';
const MESSAGE = 'salam test farazsms';
const SENDER = '3000505';
const RECEPTOR = '09120000000';

const getHeader = (headers, name) => {
    if (!headers) {
        return undefined;
    }

    if (headers[name]) {
        return headers[name];
    }

    const lowerName = name.toLowerCase();
    const keys = Object.keys(headers);

    for (let i = 0; i < keys.length; i++) {
        if (keys[i].toLowerCase() === lowerName && typeof headers[keys[i]] === 'string') {
            return headers[keys[i]];
        }
    }

    const groups = ['common', 'post', 'get', 'put', 'delete', 'head'];
    for (let i = 0; i < groups.length; i++) {
        const group = headers[groups[i]];
        if (!group) {
            continue;
        }
        if (group[name]) {
            return group[name];
        }
        const groupKeys = Object.keys(group);
        for (let j = 0; j < groupKeys.length; j++) {
            if (groupKeys[j].toLowerCase() === lowerName) {
                return group[groupKeys[j]];
            }
        }
    }

    return undefined;
}

const parseData = (data) => {
    if (typeof data === 'string') {
        return JSON.parse(data);
    }
    return data;
}

describe('TEST FARAZSMS SMS SERVICE', () => {
    let originalAdapter;
    let lastConfig;

    beforeEach(() => {
        originalAdapter = axios.defaults.adapter;
        lastConfig = null;
    })

    afterEach(() => {
        axios.defaults.adapter = originalAdapter;
    })

    const mockAdapter = (handler) => {
        axios.defaults.adapter = (config) => {
            lastConfig = config;
            return handler(config);
        }
    }

    it('sends simple sms to the farazsms endpoint with Api-Key header and JSON payload', (done) => {
        mockAdapter((config) => {
            return Promise.resolve({
                data: {
                    status: 'success',
                    message: '',
                    data: {
                        id: 6976329,
                        type: 'simple',
                        status: 'in-queue',
                        metadata: {},
                        schedule: null
                    }
                },
                status: 200,
                statusText: 'OK',
                headers: { 'content-type': 'application/json' },
                config
            })
        })

        farazsms.sendSms(API_KEY, MESSAGE, SENDER, RECEPTOR, (result) => {
            try {
                expect(lastConfig).to.exist;
                expect(lastConfig.url).to.equal('https://api.farazsms.com/ws/v1/sms/simple');
                expect(String(lastConfig.method).toLowerCase()).to.equal('post');
                expect(getHeader(lastConfig.headers, 'Api-Key')).to.equal(API_KEY);
                expect(getHeader(lastConfig.headers, 'Content-Type')).to.match(/application\/json/);
                expect(getHeader(lastConfig.headers, 'Accept')).to.match(/application\/json/);

                const payload = parseData(lastConfig.data);
                expect(payload).to.deep.equal({
                    text: MESSAGE,
                    recipients: [RECEPTOR],
                    line_number: SENDER,
                    number_format: 'english'
                });

                expect(result).to.have.property('status');
                expect(result.status).to.equal(200);
                done();
            } catch (err) {
                done(err);
            }
        })
    })

    it('sends sms when receptor is already an array', (done) => {
        mockAdapter((config) => {
            return Promise.resolve({
                data: { status: 'success', message: '', data: { id: 1 } },
                status: 200,
                statusText: 'OK',
                headers: { 'content-type': 'application/json' },
                config
            })
        })

        farazsms.sendSms(API_KEY, MESSAGE, SENDER, [RECEPTOR, '09120000001'], (result) => {
            try {
                const payload = parseData(lastConfig.data);
                expect(payload.recipients).to.deep.equal([RECEPTOR, '09120000001']);
                expect(result.status).to.equal(200);
                done();
            } catch (err) {
                done(err);
            }
        })
    })

    it('reads Api-Key from auth object', (done) => {
        mockAdapter((config) => {
            return Promise.resolve({
                data: { status: 'success', message: '', data: { id: 1 } },
                status: 200,
                statusText: 'OK',
                headers: { 'content-type': 'application/json' },
                config
            })
        })

        farazsms.sendSms({ api_key: API_KEY }, MESSAGE, SENDER, RECEPTOR, (result) => {
            try {
                expect(getHeader(lastConfig.headers, 'Api-Key')).to.equal(API_KEY);
                expect(result.status).to.equal(200);
                done();
            } catch (err) {
                done(err);
            }
        })
    })

    it('handles send sms api error response', (done) => {
        mockAdapter((config) => {
            return Promise.resolve({
                data: {
                    status: 'error',
                    message: 'invalid line number',
                    data: null
                },
                status: 200,
                statusText: 'OK',
                headers: { 'content-type': 'application/json' },
                config
            })
        })

        farazsms.sendSms(API_KEY, MESSAGE, SENDER, RECEPTOR, (result) => {
            try {
                expect(result).to.have.property('status');
                expect(result.status).to.equal(401);
                done();
            } catch (err) {
                done(err);
            }
        })
    })

    it('handles send sms request failure', (done) => {
        mockAdapter(() => {
            return Promise.reject(new Error('network error'));
        })

        farazsms.sendSms(API_KEY, MESSAGE, SENDER, RECEPTOR, (result) => {
            try {
                expect(result).to.equal('Error in getting and passing data');
                done();
            } catch (err) {
                done(err);
            }
        })
    })

    it('handles unauthorized send sms response', (done) => {
        mockAdapter((config) => {
            const error = new Error('Request failed with status code 401');
            error.response = {
                data: { status: 'error', message: 'Auth required', data: null },
                status: 401,
                statusText: 'Unauthorized',
                headers: { 'content-type': 'application/json' },
                config
            };
            return Promise.reject(error);
        })

        farazsms.sendSms(API_KEY, MESSAGE, SENDER, RECEPTOR, (result) => {
            try {
                expect(result).to.equal('Error in getting and passing data');
                done();
            } catch (err) {
                done(err);
            }
        })
    })

    it('gets account info from the farazsms balance endpoint with Api-Key header', (done) => {
        mockAdapter((config) => {
            return Promise.resolve({
                data: {
                    status: 'success',
                    message: null,
                    data: {
                        balanceAmount: 5000,
                        balanceCount: 25,
                        details: [{ count: 25, rate: 200, amount: 5000 }]
                    }
                },
                status: 200,
                statusText: 'OK',
                headers: { 'content-type': 'application/json' },
                config
            })
        })

        farazsms.getInfo(API_KEY, (result) => {
            try {
                expect(lastConfig).to.exist;
                expect(lastConfig.url).to.equal('https://api.farazsms.com/ws/v1/account/balance');
                expect(String(lastConfig.method).toLowerCase()).to.equal('get');
                expect(getHeader(lastConfig.headers, 'Api-Key')).to.equal(API_KEY);
                expect(getHeader(lastConfig.headers, 'Accept')).to.match(/application\/json/);
                expect(result).to.have.property('status');
                expect(result.status).to.equal(200);
                expect(result.result).to.equal('5000 تومان');
                done();
            } catch (err) {
                done(err);
            }
        })
    })

    it('handles get info api error response', (done) => {
        mockAdapter((config) => {
            return Promise.resolve({
                data: {
                    status: 'error',
                    message: 'Unauthorized',
                    data: null
                },
                status: 200,
                statusText: 'OK',
                headers: { 'content-type': 'application/json' },
                config
            })
        })

        farazsms.getInfo(API_KEY, (result) => {
            try {
                expect(result).to.have.property('status');
                expect(result.status).to.equal(401);
                done();
            } catch (err) {
                done(err);
            }
        })
    })

    it('handles get info request failure', (done) => {
        mockAdapter(() => {
            return Promise.reject(new Error('network error'));
        })

        farazsms.getInfo(API_KEY, (result) => {
            try {
                expect(result).to.equal('Error in getting and passing data');
                done();
            } catch (err) {
                done(err);
            }
        })
    })
})
