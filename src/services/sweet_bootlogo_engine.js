
class SweetBootLogoEngine {
    static CONFIG = {
        PARTITION_URL: "/bin/logo.img",
        PARTITION_SIZE: 67108864,

        WIDTH: 1080,
        HEIGHT: 2400,

        SLOT_SIZE: 0x76b000,
        BMP_HEADER_SIZE: 54,

        SLOTS: {
            LOGO_LOCKED: 0,
            LOGO_UNLOCKED: 1,
            FASTBOOT: 2,
            SYSTEM_DESTROYED: 3,
        },
    };

    /**
     * Generate a modified Xiaomi logo partition.
     *
     * @param {File} boot
     * @param {File} fastboot
     * @returns {Promise<Blob>}
     */
    static async generate(boot, fastboot) {
        if (!boot || !fastboot) {
            throw new Error("Boot and fastboot images are required.");
        }

        const response = await fetch(this.CONFIG.PARTITION_URL);

        if (!response.ok) {
            throw new Error("Unable to load original logo.img.");
        }

        const original = await response.arrayBuffer();

        this.validatePartition(original);

        // Always work on a fresh copy.
        const working = original.slice(0);

        const bitmaps = this.findBitmaps(working);

        this.validateBitmaps(bitmaps);

        const bootData = await this.prepareBitmap(boot);
        const fastbootData = await this.prepareBitmap(fastboot);

        // Locked logo.
        this.replaceBitmap(
            working,
            bitmaps[this.CONFIG.SLOTS.LOGO_LOCKED],
            bootData
        );

        // Unlocked logo.
        this.replaceBitmap(
            working,
            bitmaps[this.CONFIG.SLOTS.LOGO_UNLOCKED],
            bootData
        );

        // Fastboot logo.
        this.replaceBitmap(
            working,
            bitmaps[this.CONFIG.SLOTS.FASTBOOT],
            fastbootData
        );

        // SYSTEM_DESTROYED remains untouched.

        return new Blob([working], {
            type: "application/octet-stream",
        });
    }

    /**
     * Validate original partition size.
     */
    static validatePartition(buffer) {
        if (buffer.byteLength !== this.CONFIG.PARTITION_SIZE) {
            throw new Error(
                `Invalid partition size. Expected 64 MiB, received ${buffer.byteLength} bytes.`
            );
        }
    }

    static readUint32(view, offset) {
        return view.getUint32(offset, true);
    }

    static readInt32(view, offset) {
        return view.getInt32(offset, true);
    }

    static readUint16(view, offset) {
        return view.getUint16(offset, true);
    }

    /**
     * Find embedded BMP images.
     * BMP file size is dynamically detected.
     */
    static findBitmaps(buffer) {
        const view = new DataView(buffer);
        const bytes = new Uint8Array(buffer);
        const found = [];

        const { WIDTH, HEIGHT, SLOT_SIZE } = this.CONFIG;

        for (let i = 0; i + 54 <= bytes.length; i++) {
            if (bytes[i] !== 0x42 || bytes[i + 1] !== 0x4d) {
                continue;
            }

            const size = this.readUint32(view, i + 2);
            const pixelOffset = this.readUint32(view, i + 10);
            const dibSize = this.readUint32(view, i + 14);

            const width = this.readInt32(view, i + 18);
            const height = this.readInt32(view, i + 22);

            const planes = this.readUint16(view, i + 26);
            const bpp = this.readUint16(view, i + 28);
            const compression = this.readUint32(view, i + 30);

            const rowBytes = Math.floor((width * bpp + 31) / 32) * 4;
            const pixelDataSize = rowBytes * Math.abs(height);

            const valid =
                dibSize >= 40 &&
                width === WIDTH &&
                Math.abs(height) === HEIGHT &&
                planes === 1 &&
                bpp === 24 &&
                compression === 0 &&
                pixelOffset >= 14 + dibSize &&
                pixelOffset + pixelDataSize <= size &&
                size >= pixelOffset + pixelDataSize &&
                size <= SLOT_SIZE &&
                i + size <= bytes.length;

            if (!valid) continue;

            found.push({
                offset: i,
                size,
                pixelOffset,
                pixelDataSize,
                rowBytes,
                width,
                height,
                bpp,
            });

            i += size - 1;
        }

        return found;
    }

    /**
     * Validate four BMP slots and their spacing.
     */
    static validateBitmaps(bitmaps) {
        if (bitmaps.length !== 4) {
            throw new Error(
                `Expected 4 BMP images, found ${bitmaps.length}.`
            );
        }

        for (let i = 0; i < bitmaps.length; i++) {
            const bitmap = bitmaps[i];

            if (
                i > 0 &&
                bitmap.offset - bitmaps[i - 1].offset !==
                this.CONFIG.SLOT_SIZE
            ) {
                throw new Error(
                    `Unexpected bitmap slot spacing at slot ${i + 1}.`
                );
            }

            if (bitmap.size > this.CONFIG.SLOT_SIZE) {
                throw new Error(
                    `Bitmap ${i + 1} exceeds its allocated slot.`
                );
            }
        }
    }

    /**
     * Convert user artwork into 1080x2400 BGR pixels.
     */
    static async prepareBitmap(file) {
        const { WIDTH, HEIGHT } = this.CONFIG;

        let image;

        try {
            image = await createImageBitmap(file);

            const canvas = typeof OffscreenCanvas !== "undefined"
                ? new OffscreenCanvas(WIDTH, HEIGHT)
                : Object.assign(document.createElement("canvas"), {
                    width: WIDTH,
                    height: HEIGHT,
                });

            const context = canvas.getContext("2d", {
                willReadFrequently: true,
            });

            if (!context) {
                throw new Error("Unable to initialize canvas.");
            }

            const scale = Math.max(
                WIDTH / image.width,
                HEIGHT / image.height
            );

            const drawWidth = image.width * scale;
            const drawHeight = image.height * scale;

            context.imageSmoothingEnabled = true;
            context.imageSmoothingQuality = "high";

            context.drawImage(
                image,
                (WIDTH - drawWidth) / 2,
                (HEIGHT - drawHeight) / 2,
                drawWidth,
                drawHeight
            );

            const rgba = context.getImageData(
                0,
                0,
                WIDTH,
                HEIGHT
            ).data;

            const rowBytes = WIDTH * 3;
            const pixelBytes = new Uint8Array(rowBytes * HEIGHT);

            // Convert RGBA to BGR.
            for (let y = 0; y < HEIGHT; y++) {
                for (let x = 0; x < WIDTH; x++) {
                    const source = (y * WIDTH + x) * 4;
                    const target = y * rowBytes + x * 3;

                    pixelBytes[target] = rgba[source + 2];
                    pixelBytes[target + 1] = rgba[source + 1];
                    pixelBytes[target + 2] = rgba[source];
                }
            }

            return pixelBytes;
        } finally {
            image?.close();
        }
    }

    /**
     * Replace BMP pixel data.
     * Preserves the original header and unused slot bytes.
     */
    static replaceBitmap(buffer, bitmap, pixelData) {
        const { WIDTH, HEIGHT } = this.CONFIG;

        const expectedSize = WIDTH * HEIGHT * 3;

        if (pixelData.length !== expectedSize) {
            throw new Error("Invalid replacement bitmap data.");
        }

        if (pixelData.length > bitmap.pixelDataSize) {
            throw new Error(
                "Replacement artwork exceeds the original BMP pixel payload."
            );
        }

        const view = new DataView(buffer);
        const bytes = new Uint8Array(buffer);

        const start = bitmap.offset + bitmap.pixelOffset;
        const sourceRowBytes = WIDTH * 3;
        const targetRowBytes = bitmap.rowBytes;

        const positiveHeight = bitmap.height > 0;

        for (let y = 0; y < HEIGHT; y++) {
            const sourceY = positiveHeight
                ? HEIGHT - 1 - y
                : y;

            const targetY = y;

            const sourceStart = sourceY * sourceRowBytes;
            const targetStart = start + targetY * targetRowBytes;

            bytes.set(
                pixelData.subarray(
                    sourceStart,
                    sourceStart + sourceRowBytes
                ),
                targetStart
            );
        }
    }
}

export { SweetBootLogoEngine };
