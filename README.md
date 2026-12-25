# Sms Gateways
Using this Node.js REST-ful API you'll be able to send SMS using multiple services.

### List of sms panels that currently supported :


| Number  | website |
| ------------- | ------------- |
| 1  | https://sms.ir  |
| 2  | http://melipayamak.com  |
| 3  | https://kavenegar.com/  |
| 4  | https://farazsms.com  |




### Add your web service:

Add your web service info to ./gateways/gateways.json

```
"YourWebserviceName" : {
	    	"name": "YourWebserviceName",
	      	"localName" : "نام وب سرویس شما",
	        "developer": "@yourGithubId",
	        "website": "http://domain.com",
	        "logo": "/logos/YourWebserviceName.png",
	        "country": "IR",
	        "AuthType" : 1 
    	} 
```
Some web services only requires token to authorize and some of them requires username and password, you can specify Auth type using this numbers:

| Number  | Type |
| ------------- | ------------- |
| 1  | Token  |
| 2  | User Pass  |
| 3  | Other  |

You can check this types in your client and ask user to register token or username & password.

After that

Add YourWebserviceName.js to './gateways' - its name must be that name what you added to gateways.json file:

And use ./gateways/sample js for writing your codes.
 
 ## How to use?
 
 1. Clone this project
 ```
 git clone https://github.com/raychat/sms-service.git
 ```
2. Go to project directory
3. Install dependencies 
```
npm install
```
4. Then
```
node index.js 
```

 * Send SMS
 
```POST /sendSms```
 
 
 | Field  | Type |  * | Description |
| ------------- | ------------- | ------------- | ------------- |
auth | string or object  | required  | your auth data(depends on your web service it can be an object or a string) |
| message  | string  |required  | message  |
|sender  | string  |required  | sender number |
|receptor  | string  |required  | receptor number |
|gateway  | string  |required  | web service name |

 * Faraz SMS (`farazsms`)

 Faraz SMS uses token authentication (`AuthType` 1). Send the API key as `auth`, the line number as `sender`, and the receptor number as `receptor`.

 Requests are sent to `https://api.farazsms.com` with headers `Api-Key`, `Content-Type: application/json`, and `Accept: application/json`.

 Simple SMS is posted to `POST /ws/v1/sms/simple` with JSON body:

 ```
 {
   "text": "<message>",
   "recipients": ["09120000000"],
   "line_number": "<line_number>",
   "number_format": "english"
 }
 ```

 Account credit is read from `GET /ws/v1/account/balance`.

 Official docs: https://docs.farazsms.com

 * Get account information
 
```POST /getInfo```
 
 
 | Field  | Type |  * | Description |
| ------------- | ------------- | ------------- | ------------- |
auth | string or object  | required  | your auth data(depends on your web service it can be an object or a string) |
|gateway  | string  |required  | web service name |

