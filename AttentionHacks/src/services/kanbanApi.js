import {request as send} from './api.js'

const request = (path, options) => send('/kanban' + path, options)

export function getBoards() {
    return request('/boards/')
}

export function getBoard(id) {
    return request('/boards/' + id + '/')
}

export function saveBoard(id, data) {
    return request(id ? '/boards/' + id + '/' : '/boards/', {
        method: id ? 'PATCH' : 'POST',
        body: JSON.stringify(data),
    })
}

export function deleteBoard(id) {
    return request('/boards/' + id + '/', {method:'DELETE'})
}

export function getLists(){
    return request("/lists/");
}

export function createList(listTitle, board){
    return request("/lists/", {
        method: "POST",
        body: JSON.stringify({listTitle, board}),
    });
}

export function updateList(listId,listTitle){
    return request(`/lists/${listId}/`,{
        method:"PATCH",
        body: JSON.stringify({listTitle}),
    })
}

export function deleteListRequest(listId){
    return request(`/lists/${listId}/`, {
        method:"DELETE",
    });
}

export function createItem(listId, text){
    return request("/items/", {
        method: "POST",
        body: JSON.stringify({
            kanban_list: listId,
            text,
        }),
    });
}

export function updateItem(itemId, data){
    return request(`/items/${itemId}/`,{
        method:"PATCH",
        body: JSON.stringify(data),
    })
}

export function deleteItemRequest(itemId){
    return request(`/items/${itemId}/`,{
        method:"DELETE",
    });
}