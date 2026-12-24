
class Store{
    #state
    #listeners

    constructor(initialState) {
        this.#state = {...initialState}
        this.#listeners = new Set()
    }

    getState() {
        return {...this.#state}
    }

    setState(patchOrUpdater) {
        let patch 
        let prevState = this.#state
        if(typeof patchOrUpdater === 'function') {
            patch = patchOrUpdater(this.#state)
        }
        else {
            patch = patchOrUpdater
        }
        let newState = {
            ...prevState,
            ...patch
        }
        this.#state = newState
        let listenersSnapshot = [...this.#listeners]
        for(let i = 0; i < listenersSnapshot.length; i++) {
            listenersSnapshot[i](newState, prevState)
        }
    }

    subscribe(listener) {
        this.#listeners.add(listener)
        return () => {
            this.#listeners.delete(listener)
        }
    }
}

