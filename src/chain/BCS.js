/**
 * Binary Canonical Serialization (BCS) Helpers for FastSet
 * Strictly follows Little-Endian encoding for u64, u128, u256
 */
export class BCS {
    /**
     * Convert number/BigInt to 8-byte Uint8Array (u64 LE)
     * @param {number|bigint} num 
     * @returns {Uint8Array}
     */
    static u64(num) {
        const b = new Uint8Array(8);
        const big = BigInt(num);
        for(let i=0; i<8; i++) b[i] = Number((big >> BigInt(i*8)) & 255n);
        return b;
    }

    /**
     * Convert number/BigInt to 16-byte Uint8Array (u128 LE)
     * @param {number|bigint} num 
     * @returns {Uint8Array}
     */
    static u128(num) {
        const b = new Uint8Array(16);
        const big = BigInt(num);
        for(let i=0; i<16; i++) b[i] = Number((big >> BigInt(i*8)) & 255n);
        return b;
    }

    /**
     * Convert number/BigInt to 32-byte Uint8Array (u256 LE)
     * @param {number|bigint} num 
     * @returns {Uint8Array}
     */
    static u256(num) {
        const b = new Uint8Array(32);
        const big = BigInt(num);
        for(let i=0; i<32; i++) b[i] = Number((big >> BigInt(i*8)) & 255n);
        return b;
    }

    /**
     * Serialize a String into byte array (for UserData)
     * @param {string} str 
     * @returns {Uint8Array}
     */
    static stringToBytes(str) {
        const bytes = new Uint8Array(str.length);
        for (let i = 0; i < str.length; i++) {
            bytes[i] = str.charCodeAt(i);
        }
        return bytes;
    }

    /**
     * Concatenate multiple Uint8Arrays
     * @param {Uint8Array[]} arrays 
     * @returns {Uint8Array}
     */
    static concat(arrays) {
        const totalLen = arrays.reduce((acc, arr) => acc + arr.length, 0);
        const result = new Uint8Array(totalLen);
        let offset = 0;
        for(let arr of arrays) {
            result.set(arr, offset);
            offset += arr.length;
        }
        return result;
    }
}
