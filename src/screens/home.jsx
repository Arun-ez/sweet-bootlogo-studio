import JSZip from 'jszip';
import { toast } from "sonner";
import { AsciiReveal } from "ascii-reveal";
import { useEffect, useMemo, useRef, useState } from "react";
import { community_creations } from "../data/community-creations";
import { SweetBootLogoEngine } from "../services/sweet_bootlogo_engine";
import { FileArchiveIcon, FileDownIcon, ImageDownIcon, ImagePlusIcon } from "lucide-react";

const Home = () => {

    const [boot, setBoot] = useState(null);
    const [fastboot, setFastboot] = useState(null);

    const [loading, setLoading] = useState(true);

    const downloading = useRef(false);

    const previews = useMemo(
        () => (
            {
                boot: boot ? URL.createObjectURL(boot) : '/images/presets/default/boot.bmp',
                fastboot: fastboot ? URL.createObjectURL(fastboot) : '/images/presets/default/fastboot.bmp'
            }
        ),
        [
            boot,
            fastboot
        ]
    )

    const loadPreset = async (name) => {

        if (!name) return;

        try {
            setLoading(true);

            const [bootResponse, fastbootResponse] = await Promise.all(
                [
                    fetch(`/images/presets/${name}/boot.bmp`),
                    fetch(`/images/presets/${name}/fastboot.bmp`)
                ]
            );

            if (!bootResponse.ok || !fastbootResponse.ok) throw new Error('Failed to load preset images.');

            const [bootBlob, fastbootBlob] = await Promise.all(
                [
                    bootResponse.blob(),
                    fastbootResponse.blob()
                ]
            );

            const bootFile = new File(
                [bootBlob],
                'boot.bmp',
                {
                    type: 'image/bmp'
                }
            );

            const fastbootFile = new File(
                [fastbootBlob],
                'fastboot.bmp',
                {
                    type: 'image/bmp'
                }
            );

            setBoot(bootFile);
            setFastboot(fastbootFile);

        } catch (error) {
            console.error('Preset loading failed:', error);
        } finally {
            setLoading(false);
        }
    }

    const pickImage = (name) => {

        if (!name) return;

        const input = document.createElement('input');

        input.type = 'file';
        input.accept = '.bmp,image/bmp';

        input.onchange = ({ target: { files } }) => {

            if (!files.length) return;

            const file = files[0];

            if (file.type !== 'image/bmp') {
                toast.error('Please select a valid BMP image.');
                return;
            }

            const image = new Image();
            const url = URL.createObjectURL(file);

            image.onload = () => {

                URL.revokeObjectURL(url);

                if (image.width !== SweetBootLogoEngine.CONFIG.WIDTH || image.height !== SweetBootLogoEngine.CONFIG.HEIGHT) {
                    toast.error(
                        `Invalid dimensions. Expected ${SweetBootLogoEngine.CONFIG.WIDTH}×${SweetBootLogoEngine.CONFIG.HEIGHT}, got ${image.width}×${image.height}.`
                    );
                    return;
                }

                if (name === 'boot') {
                    setBoot(file);
                } else {
                    setFastboot(file);
                }
            };

            image.onerror = () => {
                URL.revokeObjectURL(url);
                toast.error('Unable to read the BMP image.');
            };

            image.src = url;
        }

        input.click();
    }

    const onDownloadBinary = async () => {

        if (downloading.current) return;

        downloading.current = true;

        toast.promise(
            (async () => {
                const blob = await SweetBootLogoEngine.generate(boot, fastboot);
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "logo.img";
                link.click();
                URL.revokeObjectURL(url);
            })(),
            {
                loading: "Generating...",
                success: "Download started",
                error: (error) => error.message || "Failed to generate",
                finally: () => downloading.current = false
            }
        );
    };

    const onDownloadFlashableZip = async () => {

        if (downloading.current) return;

        downloading.current = true;

        toast.promise(
            (async () => {
                const blob = await SweetBootLogoEngine.generate(
                    boot,
                    fastboot
                );

                const response = await fetch('/bin/flashable.zip');

                if (!response.ok) throw new Error('Failed to load flashable ZIP template.');

                const template = await response.blob();

                const zip = await JSZip.loadAsync(template);

                zip.file('logo.img', blob);

                const output = await zip.generateAsync(
                    {
                        type: 'blob',
                        compression: 'DEFLATE',
                        compressionOptions: { level: 6 }
                    }
                );

                const url = URL.createObjectURL(output);

                const link = document.createElement('a');

                link.href = url;
                link.download = 'sweet-boot-logo-flashable.zip';

                document.body.appendChild(link);
                link.click();
                link.remove();

                URL.revokeObjectURL(url);

            })(),
            {
                loading: 'Generating...',
                success: 'Download started',
                error: (error) => error.message || 'Failed to generate',
                finally: () => downloading.current = false
            }
        );
    };

    const download = (source, name) => {
        const link = document.createElement("a");
        link.href = source;
        link.download = name;
        link.click();
    }

    useEffect(
        () => {
            loadPreset('default');
        },
        []
    )

    return (
        <div className="flex flex-col lg:flex-row">

            <aside className="flex flex-col flex-1 lg:sticky top-0 h-auto lg:h-screen border-b lg:border-r bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] bg-size-[20px_20px] bg-fixed overflow-auto">

                <div className="bg-bg-primary border-b p-6 flex flex-wrap gap-6 justify-between items-center">

                    <div className="flex items-center gap-3">
                        <div className="size-10 bg-white rounded-full relative">
                            <div className="bg-bg-primary h-2 w-6.5 absolute right-0 top-2" ></div>
                            <div className="bg-bg-primary h-2 w-6.5 absolute left-0 bottom-2" ></div>
                        </div>
                        <div>
                            <h1 className="font-medium uppercase"> Bootlogo Studio </h1>
                            <p className="text-xs text-neutral-400"> Redmi Note 10 Pro / Pro Max </p>
                        </div>
                    </div>

                    <div className="flex gap-3 items-center">
                        <button
                            title="Download logo.img file"
                            onClick={onDownloadBinary}
                            className="bg-blue-500 px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer select-none transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-blue-400 hover:scale-105 hover:shadow-[0_4px_14px_rgba(59,130,246,0.35)] active:scale-95 active:duration-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary motion-reduce:transition-none"
                        >
                            <FileDownIcon className="size-4" />
                            logo.img
                        </button>
                        <button
                            title="Download flashable zip package"
                            onClick={onDownloadFlashableZip}
                            className="bg-blue-500 px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer select-none transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-blue-400 hover:scale-105 hover:shadow-[0_4px_14px_rgba(59,130,246,0.35)] active:scale-95 active:duration-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary motion-reduce:transition-none"
                        >
                            <FileArchiveIcon className="size-4" />
                            Flashable Zip
                        </button>
                    </div>
                </div>

                <div className="flex justify-center items-center flex-1 w-full p-6">
                    <div className="grid grid-cols-2 max-w-2xl gap-6">
                        <div className="flex flex-col gap-6 items-center">
                            <AsciiReveal
                                preset='terminal'
                                duration='fast'
                                loading={loading}
                                className="border rounded-2xl md:rounded-3xl aspect-9/20 overflow-hidden"
                                as={'div'}
                            >
                                <img
                                    loading='lazy'
                                    src={previews?.boot}
                                    className="h-full w-full"
                                    alt="Boot Preview"
                                />
                            </AsciiReveal>

                            <div className="flex justify-center items-center w-full gap-3">
                                <button
                                    name={'boot'}
                                    onClick={() => pickImage('boot')}
                                    title="Select Boot Logo Image"
                                    className="bg-bg-secondary size-12 rounded-full flex justify-center items-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:bg-neutral-700 hover:shadow-[0_6px_20px_rgba(0,0,0,0.3)] active:scale-90 active:duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 cursor-pointer select-none"
                                >
                                    <ImagePlusIcon className="size-6 transition-transform duration-300 ease-out group-hover:rotate-6" />
                                </button>
                                <button
                                    title="Download Boot Logo Image"
                                    onClick={() => download(previews.boot, 'boot.bmp')}
                                    className="bg-bg-secondary size-12 rounded-full flex justify-center items-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:bg-neutral-700 hover:shadow-[0_6px_20px_rgba(0,0,0,0.3)] active:scale-90 active:duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 cursor-pointer select-none"
                                >
                                    <ImageDownIcon className="size-6 transition-transform duration-300 ease-out group-hover:rotate-6" />
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col gap-6 items-center">
                            <AsciiReveal
                                preset='terminal'
                                duration='fast'
                                loading={loading}
                                className="border rounded-2xl md:rounded-3xl aspect-9/20 overflow-hidden"
                                as={'div'}
                            >
                                <img
                                    loading='lazy'
                                    src={previews?.fastboot}
                                    className="h-full w-full"
                                    alt="Fastboot Preview"
                                />
                            </AsciiReveal>
                            <div className="flex justify-center items-center w-full gap-3">
                                <button
                                    name="fastboot"
                                    title="Select Fastboot Logo Image"
                                    onClick={() => pickImage('fastboot')}
                                    className="bg-bg-secondary size-12 rounded-full flex justify-center items-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:bg-neutral-700 hover:shadow-[0_6px_20px_rgba(0,0,0,0.3)] active:scale-90 active:duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 cursor-pointer select-none"
                                >
                                    <ImagePlusIcon className="size-6 transition-transform duration-300 ease-out group-hover:rotate-6" />
                                </button>
                                <button
                                    title="Download Fastboot Logo Image"
                                    onClick={() => download(previews.fastboot, 'fastboot.bmp')}
                                    className="bg-bg-secondary size-12 rounded-full flex justify-center items-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:bg-neutral-700 hover:shadow-[0_6px_20px_rgba(0,0,0,0.3)] active:scale-90 active:duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 cursor-pointer select-none"
                                >
                                    <ImageDownIcon className="size-6 transition-transform duration-300 ease-out group-hover:rotate-6" />
                                </button>

                            </div>
                        </div>
                    </div>
                </div>

            </aside>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6 p-6 w-full lg:w-100 auto-rows-min">

                <p className="text-xs text-neutral-400 leading-relaxed p-3 bg-bg-secondary rounded-2xl col-span-1 sm:col-span-2 lg:col-span-1">
                    <span className="text-neutral-200 font-medium">Disclaimer: </span>
                    This tool is provided as-is. Use it at your own risk.
                    Always keep a backup of your original logo partition.
                </p>

                <h2 className="text-xl font-semibold leading-6 col-span-1 sm:col-span-2 lg:col-span-1"> Community Creations </h2>

                {
                    community_creations.map(
                        ({ name, key, creator }) => (
                            <div
                                key={key}
                                className="bg-bg-secondary p-3 rounded-2xl flex gap-6"
                            >
                                <div className="grid grid-cols-2 gap-1.5 flex-1/3">
                                    <img
                                        loading='lazy'
                                        src={`/images/presets/${key}/boot.bmp`}
                                        className="border aspect-9/20 rounded-lg"
                                        alt="Boot Preview"
                                    />
                                    <img
                                        loading='lazy'
                                        src={`/images/presets/${key}/fastboot.bmp`}
                                        className="border aspect-9/20 rounded-lg"
                                        alt="Boot Preview"
                                    />
                                </div>
                                <div className="flex-2/3">
                                    <h3 className="font-medium truncate"> {name} </h3>

                                    <p className="text-neutral-400 text-xs mt-1">
                                        Created by{" "}
                                        <span className="text-neutral-300 font-medium">
                                            {creator}
                                        </span>
                                    </p>

                                    <button
                                        title="Apply this design"
                                        onClick={() => loadPreset(key)}
                                        className="bg-blue-500 px-6 py-2 rounded-full w-max text-xs mt-4 cursor-pointer select-none transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-blue-400 hover:scale-105 hover:shadow-[0_4px_14px_rgba(59,130,246,0.35)] active:scale-95 active:duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary motion-reduce:transition-none"
                                    >
                                        Apply
                                    </button>
                                </div>
                            </div>
                        )
                    )
                }
            </div>

        </div>
    )
}

export { Home };