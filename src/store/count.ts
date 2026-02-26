import { defineStore } from 'pinia'

export const useCountStore = defineStore('count', {
    state: () => ({
        count: 0,
        isAlert: false
    }),
    actions: {
        increaseCount() {
            this.count++
        },
        AlertMessage(msg: string) {
            if (this.count >= 10 && !this.isAlert) {
                alert(msg)
                this.isAlert = true
            }
        }
    }
})
