import { AsciiReveal } from "ascii-reveal";
import { useEffect, useMemo, useState } from "react";
import { SweetBootLogoEngine } from "../services/sweet_bootlogo_engine";

const presets = [
    {
        name: 'Default',
        key: 'default',
        creator: 'Studio'
    },
    {
        name: 'Google',
        key: 'google',
        creator: 'ArunEz'
    }
]

const Home = () => {

    const [boot, setBoot] = useState(null);
    const [fastboot, setFastboot] = useState(null);

    const [loading, setLoading] = useState(true);

    const [downloading, setDownloading] = useState(false);

    const previews = useMemo(
        () => (
            {
                boot: boot ? URL.createObjectURL(boot) : undefined,
                fastboot: fastboot ? URL.createObjectURL(fastboot) : undefined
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

    const pickImage = ({ target: { name } }) => {

        const input = document.createElement('input');

        input.type = 'file';
        input.accept = '.bmp,image/bmp';

        input.onchange = ({ target: { files } }) => {

            if (!files.length) return;

            const file = files[0];

            if (file.type !== 'image/bmp') {
                alert('Please select a valid BMP image.');
                return;
            }

            if (name == 'boot') {
                setBoot(file);
            } else {
                setFastboot(file);
            }
        }

        input.click();
    }

    const onDownloadBinary = async () => {

        try {
            setDownloading(true);

            const blob = await SweetBootLogoEngine.generate(boot, fastboot);

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download = "logo.img";

            link.click();

            URL.revokeObjectURL(url);

        } catch (error) {
            alert(error.message);
        } finally {
            setDownloading(false);
        }
    }

    const onDownloadFlashableZip = async () => {

        try {
            setDownloading(true);

            const blob = await SweetBootLogoEngine.generate(boot, fastboot);

            const file = new File(
                [blob],
                'logo.img',
                {
                    type: blob.type
                }
            );


        } catch (error) {
            alert(error.message);
        } finally {
            setDownloading(false);
        }
    }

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
        <div className="mx-auto flex flex-col lg:flex-row">

            <aside className="flex flex-col gap-6 flex-1 p-6 lg:sticky top-0 h-auto lg:h-screen border-b lg:border-r">
                <div className="grid grid-cols-2 max-w-lg gap-6">
                    <div className="flex flex-col gap-6 items-center">
                        <AsciiReveal
                            preset='terminal'
                            duration='fast'
                            loading={loading}
                            className="border rounded-2xl md:rounded-3xl aspect-9/20 overflow-hidden"
                            as={'div'}
                        >
                            <img
                                src={previews?.boot}
                                className="h-full w-full"
                                alt="Boot Preview"
                            />
                        </AsciiReveal>

                        <div className="flex items-center w-full gap-3">
                            <button name={'boot'} onClick={pickImage} className="bg-blue-500 px-4 py-1 rounded-2xl w-full"> Change </button>
                            <button onClick={() => download(previews.boot, 'boot.bmp')} className="bg-blue-500 px-4 py-1 rounded-2xl w-full"> Download </button>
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
                                src={previews?.fastboot}
                                className="h-full w-full"
                                alt="Fastboot Preview"
                            />
                        </AsciiReveal>
                        <div className="flex items-center w-full gap-3">
                            <button name={'fastboot'} onClick={pickImage} className="bg-blue-500 px-4 py-1 rounded-2xl w-full"> Change </button>
                            <button onClick={() => download(previews.fastboot, 'fastboot.bmp')} className="bg-blue-500 px-4 py-1 rounded-2xl w-full"> Download </button>
                        </div>
                    </div>
                </div>

                <div>

                </div>
                <button
                    disabled={downloading}
                    onClick={onDownloadBinary}
                    className="bg-blue-500 px-4 py-1 rounded-2xl w-sm"
                >
                    Download logo.img
                </button>
                <button
                    disabled={downloading}
                    onClick={onDownloadFlashableZip}
                    className="bg-blue-500 px-4 py-1 rounded-2xl w-sm"
                >
                    Download flashbale zip
                </button>


            </aside>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6 p-6 w-full lg:w-100 auto-rows-min">

                <h2 className="text-3xl font-semibold leading-6 col-span-1 sm:col-span-2 lg:col-span-1"> Presets </h2>

                {
                    presets.map(
                        ({ name, key, creator }) => (
                            <div
                                key={key}
                                className="bg-bg-secondary p-3 rounded-2xl flex gap-6"
                            >
                                <div className="grid grid-cols-2 gap-1.5 flex-1/3">
                                    <img
                                        src={`/images/presets/${key}/boot.bmp`}
                                        className="border aspect-9/20 rounded-lg"
                                        alt="Boot Preview"
                                    />
                                    <img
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
                                        onClick={() => loadPreset(key)}
                                        className="bg-blue-500 px-4 py-2 rounded-full w-max text-xs mt-4"
                                    >
                                        Customize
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