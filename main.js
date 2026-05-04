const https = require('https');
const express = require('express');
const path = require('path');
const { isStringObject } = require('util/types');

const APP_ID = "1111"; //TOP SECRET!!
const COMMANDS = ['getPlayerInfo','getPlayerTanksInfo']
const app = express();

app.use(express.json());
app.use(express.static('public'))

function getPlayerID(playerName){
    return new Promise((resolve, reject) => {
        https.get(`https://api.worldoftanks.eu/wot/account/list/?application_id=${APP_ID}&search=${playerName}`, (res)=>{
            let data="";
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const result = JSON.parse(data);
                    resolve(result);
                } catch (e) {
                    console.error('PARSE ERROR:', e.message);
                    reject(e.message);
                }
            });
        })
    })
}


function getPlayerInfo(accountID){
    return new Promise((resolve, rejects)=>{
        https.get(`https://api.worldoftanks.eu/wot/account/info/?application_id=${APP_ID}&account_id=${accountID}`, (res)=>{
            let data="";
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const result = JSON.parse(data);
                    resolve(result);
                } catch (e) {
                    console.error('PARSE ERROR:', e.message);
                    reject(e.message);
                }
            });
        })
    })
}


function getTanksInfo(account_id,id_list){
    let list = id_list.splice(0,100);
    return new Promise((resolve, reject)=>{
        https.get(`https://api.worldoftanks.eu/wot/encyclopedia/vehicles/?application_id=${APP_ID}&tank_id=${list.join('%2C+')}`, (res)=>{
            let data="";
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const result = JSON.parse(data);
                    resolve(result);
                } catch (e) {
                    console.error('PARSE ERROR:', e.message);
                    reject(e.message);
                }
            });
        });
    });
}


function getPlayerTanksInfo(accountID){
    return new Promise((resolve,reject)=>{
        https.get(`https://api.worldoftanks.eu/wot/account/tanks/?application_id=${APP_ID}&account_id=${accountID}`, (res)=>{
            let data="";
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const result = JSON.parse(data);
                    // resolve(result['data'][`${tank_id}`]['images']);
                    resolve(result);
                } catch (e) {
                    console.error('PARSE ERROR:', e.message);
                    reject(e.message);
                }
            });
        })
    })
}


// function getTankInfo(tankID){
//     return new Promise((resolve,reject)=>{
//         https.get(`https://api.worldoftanks.eu/wot/encyclopedia/vehicles/?application_id=${APP_ID}&tank_id=${tankID}`, (res)=>{
//             let data="";
//             res.on('data', (chunk) => {
//                 data += chunk;
//             });

//             res.on('end', () => {
//                 try {
//                     const result = JSON.parse(data);
//                     resolve(result['data'][`${tankID}`]['images']);
//                 } catch (e) {
//                     console.error('PARSE ERROR:', e.message);
//                     reject(e.message);
//                 }
//             });
//         })
//     })
// }







function userCheck(req, res){
    try{
        if(!req.body.userName.replaceAll(' ','')){
            console.log('empty!');
            return res.status(400).send(JSON.stringify({data: 'EMPTY_FIELD'}));
        }
        return req.body.userName;
    }
    catch(err){
        return res.status(400).send(JSON.stringify({data:`INVALID_FIELD: ${err.message}`}));
    }
}

app.all('/api/{*splat}',(req, res)=>{
    switch(req.path){
        case '/api/getPlayer': {
            let result = "";
            let name = userCheck(req, res);
            getPlayerID(name)
            .then(data=>{
                res.send(JSON.stringify(data)).end()
            });
        }break;
        case '/api/getPlayerInfo': {
            const account_id = req.body.account_id;
            if(!account_id){
                res.status(400).send("SOMETHING_WENT_WRONG_WITH_ACCOUNT_ID").end();
            }
            getPlayerInfo(account_id)
            .then(data=>{
                res.send(JSON.stringify(data)).end();
            })
        }break;
        case '/api/getPlayerTanksInfo': {
            const account_id = req.body.account_id;
            if(!account_id){
                res.status(400).send("SOMETHING_WENT_WRONG_WITH_ACCOUNT_ID").end();
            }
            getPlayerTanksInfo(account_id)
            .then(data=>{
                getTanksInfo(account_id, data.data[account_id].map(elem=>elem.tank_id)).then(result=>{
                    res.send(JSON.stringify([data,result])).end();
                })
            })
        }break;
        default:
            res.status(404).send(JSON.stringify({data: "INCORECT_COMMAND"})).end();
    }
});



app.listen(3000, ()=>{console.log('on port 3000')});