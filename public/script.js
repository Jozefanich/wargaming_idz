
const inputUserName = document.getElementById('userName');
const requestSelectUser = document.getElementById('selectUser');

const players = document.getElementById('searchResult');


const search = document.getElementById('box');

const requestPlayer = document.getElementById('getPlayerInfo');
const requestTanks = document.getElementById('getPlayerTanksInfo');

const request = document.getElementById('requestResult');


requestSelectUser.onclick=()=>{
    if(!inputUserName.value.replaceAll(' ','')){
        console.log("EMPTY_FIELD");
        return;
    }
    document.getElementById('errormsg').innerHTML="";
    const data = {userName: inputUserName.value};
    fetch('http://localhost:3000/api/getPlayer', {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(data)})
    .then(response=>response.json())
    .then(data=>{
        players.innerHTML="";
        if(data.error){
            throw(data.error);
        }
        search.classList.remove('hiden');
        for(let elem of data.data){
            players.insertAdjacentHTML('beforeend', `<input type="radio" name="nickname" id="${elem.account_id}"> <label for="${elem.account_id}" value="${elem.nickname}">${elem.nickname}</label><br>`);
        }
        players.firstElementChild.click();
    })
    .catch(err=>{
        players.innerHTML="";
        search.classList.add('hiden');
        document.getElementById('errormsg').innerText=err.message;
        console.log(err.message);
    });
}

function toDate(num){
    return new Date(num * 1000).toLocaleString();
}

requestPlayer.onclick = ()=>{
    document.getElementById('requesterror').innerText="";
    request.innerHTML="";
    const id = document.querySelector('input:checked').id;
    fetch('http://localhost:3000/api/getPlayerInfo', {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({account_id: id})})
    .then(response=>response.json())
    .then(data=>{
        console.log(data);
        let items = data.data[id]
        let {nickname,last_battle_time,logout_at,created_at, updated_at} = items;
        last_battle_time=toDate(last_battle_time);
        logout_at=toDate(logout_at);
        created_at=toDate(created_at);
        updated_at=toDate(updated_at);

        let {wins,losses}=items['statistics']['all'];
        let obj = {nickname,last_battle_time,logout_at,created_at, updated_at, wins,losses};
        let keys = Object.keys(obj);
        request.innerHTML="<table><tbody></tbody></table>";
        let table = request.lastElementChild.lastElementChild;
        for(let key of keys){
                table.insertAdjacentHTML('beforeend', `<tr><td>${key}</td><td>${obj[key]}</td></tr>`);
        }
    })
    .catch(err=>{
        document.getElementById('requesterror').innerText=err.message;
    })
};

function markDecoder(mark){
    let res="";
    switch(mark){
        case 1:res='3rd Class';break;
        case 2:res='2nd Class';break;
        case 3:res='1st Class';break;
        case 4:res='Ace Tanker';break;
        default:res='None';
    }
    return res;
}

requestTanks.onclick = ()=>{
    const id = document.querySelector('input:checked').id;
    fetch('http://localhost:3000/api/getPlayerTanksInfo', {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({account_id: id})})
    .then(response=>response.json())
    .then(data=>{
        let player_statistic = data[0].data[id];
        let tanks = data[1].data
        request.innerHTML="<table><thead><th>Picture</th><th>Name</th><th>Type</th><th>Level</th><th>Nation</th><th>Battles</th><th>Wins</th><th>Mark of mastery</th></thead><tbody></tbody></table>";
        let table = request.lastElementChild.lastElementChild;
        for(let element in player_statistic){
        try{

            let elem = player_statistic[element];
            let tank_item = tanks[elem.tank_id];
            table.insertAdjacentHTML('beforeend', 
                `<tr>
                <td><image src="${tank_item.images.big_icon}" alt="${elem.tank_id}"></td>
                <td>${tank_item.name}</td>
                <td>${tank_item.type}</td>
                <td>${tank_item.tier}</td>
                <td>${tank_item.nation}</td>
                <td>${elem.statistics.battles}</td>
                <td>${elem.statistics.wins}</td>
                <td>${markDecoder(elem.mark_of_mastery)}</td>
                </tr>`);
        }
        catch(err){
            // console.log(err)
        }
        }
    })
};