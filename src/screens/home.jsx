import { AsciiReveal } from "ascii-reveal";
import { useEffect, useMemo, useState } from "react";
import { SweetBootLogoEngine } from "../services/sweet_bootlogo_engine";

const presets = [
    {
        name: 'Default',
        key: 'default'
    },
    {
        name: 'Google',
        key: 'google'
    },
]

const Home = () => {

    const [boot, setBoot] = useState(null);
    const [fastboot, setFastboot] = useState(null);

    const [loading, setLoading] = useState(true);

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

    const onGenerate = async () => {

        try {
            const blob = await SweetBootLogoEngine.generate(boot, fastboot);

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = "logo.img";
            link.click();

            URL.revokeObjectURL(url);
        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    }

    useEffect(
        () => {
            loadPreset('default');
        },
        []
    )

    return (
        <div className="max-w-7xl mx-auto p-6 flex flex-col gap-6">

            <section className="flex gap-6">
                <div className="flex flex-col gap-6 items-center">
                    <AsciiReveal
                        preset='terminal'
                        duration='fast'
                        loading={loading}
                    >
                        <img
                            src={previews?.boot}
                            className="border aspect-9/20 w-64 rounded-2xl md:rounded-3xl"
                            alt="Boot Preview"
                        />
                    </AsciiReveal>

                    <button name={'boot'} onClick={pickImage} className="bg-blue-500 px-4 py-1 rounded-2xl"> Change </button>
                </div>

                <div className="flex flex-col gap-6 items-center">
                    <AsciiReveal
                        preset='terminal'
                        duration='fast'
                        loading={loading}
                    >
                        <img
                            src={previews?.fastboot}
                            className="border aspect-9/20 w-64 rounded-2xl md:rounded-3xl"
                            alt="Fastboot Preview"
                        />
                    </AsciiReveal>
                    <button name={'fastboot'} onClick={pickImage} className="bg-blue-500 px-4 py-1 rounded-2xl"> Change </button>
                </div>
            </section>

            <section className="flex flex-col gap-6">

                {
                    presets.map(
                        ({ name, key }) => (
                            <button className="bg-blue-500 px-4 py-1 rounded-2xl w-max" onClick={() => loadPreset(key)} > {name} </button>
                        )
                    )
                }

                <button name={'fastboot'} onClick={onGenerate} className="bg-blue-500 px-4 py-1 rounded-2xl w-sm"> Generate </button>
            </section>



        </div>
    )
}

export { Home };