# Sweet Bootlogo Studio

```{=html}
<p align="center">
```
`<strong>`{=html}Customize your Xiaomi boot logo with your own
artwork.`</strong>`{=html}
```{=html}
</p>
```
```{=html}
<p align="center">
```
A browser-based boot logo generator for compatible Xiaomi Redmi Note 10
Pro family devices.
```{=html}
</p>
```
```{=html}
<p align="center">
```
`<a href="https://sweet-bootlogo-studio.arunshaw.in/">`{=html}Live
Demo`</a>`{=html} ·
`<a href="https://github.com/Arun-ez/sweet-bootlogo-studio">`{=html}Source
Code`</a>`{=html} ·
`<a href="https://github.com/Arun-ez/sweet-bootlogo-studio/issues">`{=html}Report
an Issue`</a>`{=html}
```{=html}
</p>
```

------------------------------------------------------------------------

## Overview

**Sweet Bootlogo Studio** is a web application that lets you customize
the boot-time logo images used by supported Xiaomi devices. Select your
own BMP artwork or choose from the available presets, preview the
result, and generate the files needed for installation.

The project is intended for the **Redmi Note 10 Pro / Redmi Note 10 Pro
Max family and the Flow Max variant referenced by this project**. Device
naming, regional variants, firmware, and partition layouts can differ.
Always confirm that your exact device and firmware are compatible before
installing anything.

The application runs in the browser. Image processing and package
generation are performed on the client side; the project uses JSZip to
create ZIP archives.

> **Important:** This is an enthusiast customization tool, not an
> official Xiaomi application. It is not affiliated with, endorsed by,
> or supported by Xiaomi.

## Features

-   **Custom boot artwork:** use your own supported BMP image.
-   **Fastboot artwork:** choose a separate image for the fastboot
    screen.
-   **Preset gallery:** load available community or built-in presets.
-   **Image validation:** the project is designed around a 1080 × 2400
    BMP image format.
-   **Boot logo image generation:** generate a modified `logo.img` from
    the selected artwork and the project's base image.
-   **Flashable ZIP generation:** package the generated image for the
    supported recovery-based installation workflow provided by the
    project.
-   **Browser-based workflow:** no separate desktop image editor or
    backend service is required for the normal generation flow.

The exact set of presets and UI options may change as the project
evolves.

## Screenshots

Add screenshots of the current application here. For example:

``` md
![Sweet Bootlogo Studio interface](docs/screenshots/home.png)
```

You can create a `docs/screenshots/` directory and place screenshots
there.

## Live application

Use the hosted version:

**https://sweet-bootlogo-studio.arunshaw.in/**

The live application is the easiest way to use the tool without setting
up a development environment.

------------------------------------------------------------------------

## How it works

The project modifies a copy of the repository's base Xiaomi logo
partition image. It does not create a complete firmware image or modify
Android system files.

The generator uses the following layout constants in its
image-generation logic:

  Setting                                                      Value
  ------------------------------------ -----------------------------
  Base image path in the application                 `/bin/logo.img`
  Expected partition image size          `67,108,864 bytes` (64 MiB)
  Artwork width                                            `1080 px`
  Artwork height                                           `2400 px`
  Slot size                                               `0x76B000`
  BMP header size                                         `54 bytes`

The logo image contains multiple fixed-size slots. The current generator
maps the selected artwork to the project's configured slots:

  Slot                 Purpose
  -------------------- --------------------------------------------------
  `LOGO_LOCKED`        Normal boot logo when the bootloader is locked
  `LOGO_UNLOCKED`      Normal boot logo when the bootloader is unlocked
  `FASTBOOT`           Fastboot-mode logo
  `SYSTEM_DESTROYED`   Reserved slot in the project's slot map

The generator places the selected boot artwork in both the locked and
unlocked boot-logo slots, and the selected fastboot artwork in the
fastboot slot. The reserved slot is not a user-selectable artwork slot
in the standard workflow.

These values describe the implementation's expected binary layout. They
are **not universal Xiaomi partition specifications** and must not be
reused for another device without verifying its partition format.

------------------------------------------------------------------------

# Getting started

## Requirements

Install the following software before running the project locally:

  -----------------------------------------------------------------------
  Requirement                         Version / notes
  ----------------------------------- -----------------------------------
  Git                                 Any recent version

  Node.js                             `20.19+` or `22.12+` (or a newer
                                      supported Node.js release)

  npm                                 Included with Node.js

  Web browser                         A recent version of Chrome,
                                      Firefox, Edge, or Safari

  Code editor                         VS Code or any editor you prefer
  -----------------------------------------------------------------------

Vite 8 requires Node.js `20.19+` or `22.12+`. Check your installed
versions:

``` bash
node --version
npm --version
git --version
```

If Node.js is missing or too old, install a supported version from
[nodejs.org](https://nodejs.org/).

## 1. Clone the repository

Open a terminal and run:

``` bash
git clone https://github.com/Arun-ez/sweet-bootlogo-studio.git
```

Move into the project directory:

``` bash
cd sweet-bootlogo-studio
```

The repository's active branch is `production`. If your clone does not
check it out automatically, run:

``` bash
git switch production
```

## 2. Install dependencies

Install the dependencies declared in `package.json`:

``` bash
npm install
```

If you want a clean, lockfile-based installation (recommended for CI or
reproducible installs), use:

``` bash
npm ci
```

Use one of these installation commands, not both consecutively. `npm ci`
removes the existing `node_modules` directory and installs the versions
recorded in `package-lock.json`.

## 3. Start the development server

Run:

``` bash
npm run dev
```

Vite will print a local URL in the terminal, usually:

``` text
http://localhost:5173/
```

Open that address in your browser. Changes to the source files will be
reflected through Vite's hot module replacement.

To make the development server accessible from other devices on your
local network, you can run:

``` bash
npm run dev -- --host 0.0.0.0
```

Only expose the development server on a trusted network.

## 4. Build for production

Create an optimized production build:

``` bash
npm run build
```

Vite writes the generated static website to the `dist/` directory.

## 5. Preview the production build locally

After building, run:

``` bash
npm run start
```

The project's `start` script runs Vite's preview server. The terminal
will show the local preview URL (commonly `http://localhost:4173/`).

This preview server is intended for checking the production build
locally. It is not a production web server.

------------------------------------------------------------------------

## Available npm scripts

The following scripts are defined in the repository's `package.json`:

  Command           Description
  ----------------- ---------------------------------------------------
  `npm run dev`     Starts the Vite development server
  `npm run build`   Creates the optimized production build in `dist/`
  `npm run lint`    Runs ESLint against the project
  `npm run start`   Runs Vite's local production preview server

Run the linter before submitting changes:

``` bash
npm run lint
```

------------------------------------------------------------------------

# Using the application

The following is the general workflow for using the hosted or locally
running application. Button labels and screen layout may change between
versions.

## 1. Choose the boot logo

-   Open Sweet Bootlogo Studio.
-   Select a preset from the available preset gallery, or choose your
    own image.
-   Check the preview before generating the output.
-   The normal boot artwork is used for both the locked and unlocked
    boot-logo slots in the current generator.

## 2. Choose the fastboot logo

-   Select a separate fastboot image or load one from a preset.
-   Confirm that the preview shows the intended artwork.
-   The fastboot artwork is written to the configured fastboot slot.

## 3. Use a valid image

The image-generation logic is built for BMP artwork with these
dimensions:

-   **Width:** `1080 px`
-   **Height:** `2400 px`
-   **Format:** BMP (`.bmp`)

Use an image with the exact expected dimensions. If an image is
rejected, open it in an image editor, resize or export it to the
required format, and try again.

Do not simply rename a PNG or JPEG file to `.bmp`. Convert or export the
image to a genuine BMP file.

## 4. Generate the output

Once both artwork selections are ready:

-   Review the boot and fastboot previews.
-   Generate the output using the relevant download action in the
    application.
-   Wait for generation and ZIP packaging to finish.
-   Keep the downloaded files unchanged until you are ready to install
    them.

Depending on the available actions in the current application version,
the tool can generate:

-   **`logo.img`** --- the generated logo partition image.
-   **Flashable ZIP** --- a recovery-installable package generated by
    the application.

The generated ZIP is intended to simplify installation. Use only a
package generated for your exact supported device and installation
method.

------------------------------------------------------------------------

# Installing the generated logo

> **Read this section carefully. Flashing an incompatible logo image or
> package can cause boot, display, or device-recovery problems. Proceed
> only if you understand the recovery process for your device.**

## Before installing

1.  Confirm your exact device model and codename. Do not rely only on a
    retail name such as "Redmi Note 10 Pro".
2.  Confirm that the package is intended for your exact device variant
    and firmware.
3.  Make a complete backup of important data. Keep a copy somewhere
    other than the phone.
4.  Ensure that the bootloader and recovery environment meet the
    requirements of the installation method you intend to use.
5.  Keep a known-good stock logo image or a complete device-specific
    recovery package available.
6.  Charge the phone sufficiently and do not interrupt the installation.
7.  Read the package's included instructions before flashing it.

## Recovery installation (flashable ZIP)

If the generated ZIP is explicitly compatible with your device and
custom recovery:

1.  Copy the generated flashable ZIP to the phone's internal storage or
    an external USB drive accessible from recovery.
2.  Boot into the custom recovery supported by your device.
3.  Confirm that recovery has correctly identified the device and can
    access the ZIP.
4.  Select **Install** (the wording can differ by recovery).
5.  Choose the generated Sweet Bootlogo Studio ZIP.
6.  Read the recovery's confirmation screen and verify the selected
    file.
7.  Swipe or confirm to install, if the package and recovery require it.
8.  Wait until recovery reports that the operation has completed.
9.  Reboot only after the recovery process has finished.

Do not flash the package if recovery reports an error, the device is not
supported, or the package contents do not match the instructions for
your device.

## About the generated `logo.img`

The standalone `logo.img` is a raw partition image. It is **not** an
ordinary photo and should not be opened or installed like an APK.

Do not flash it using a generic command copied from another Xiaomi
model. Partition names, sizes, slots, and flashing procedures vary by
device and firmware. Use a device-specific, verified procedure only. If
you are not certain which partition and method apply to your phone, use
the supported flashable ZIP workflow or do not proceed.

## After installation

-   Reboot and check the normal boot logo.
-   If you intentionally customized the fastboot logo, enter fastboot
    mode only when needed and verify its appearance.
-   If the device behaves unexpectedly, stop experimenting and restore
    using a known-good, device-specific recovery procedure.

------------------------------------------------------------------------

# Project structure

The repository is a Vite application. The top-level structure includes:

``` text
sweet-bootlogo-studio/
├── .github/
│   └── workflows/       # GitHub Actions workflows
├── public/
│   └── bin/
│       └── logo.img     # Base logo image used by the generator
├── src/                 # React application and image-generation logic
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
└── vite.config.js
```

This is a high-level overview. Individual source files and assets may be
added, removed, or reorganized as the project develops.

## Main technologies

  Technology       Role
  ---------------- -----------------------------------------
  React 19         User interface
  Vite 8           Development server and production build
  Tailwind CSS 4   Styling
  JSZip            ZIP archive generation
  Sonner           Toast notifications
  Lucide React     Interface icons
  JavaScript       Application and image-generation logic

------------------------------------------------------------------------

# Development notes

## Changing presets

Presets are maintained in the project source and their corresponding
image assets are stored in the public assets area. When adding a preset:

1.  Add the required preview and source BMP assets in the appropriate
    preset directory.
2.  Register the preset using the same data structure and naming
    convention as the existing presets.
3.  Verify that both boot and fastboot artwork load correctly.
4.  Test image validation and output generation with the new preset.
5.  Run `npm run lint` and `npm run build`.

Keep asset paths consistent with the existing project conventions.

## Changing the image-generation logic

The logo generator depends on the base `logo.img` file and its fixed
binary layout. Before changing dimensions, slot offsets, slot sizes, or
partition size:

1.  Verify the target device's actual partition layout from a trusted
    device-specific source.
2.  Inspect the original binary and confirm the image format and slot
    boundaries.
3.  Check BMP header and pixel-data assumptions.
4.  Ensure that generated output remains exactly the expected partition
    size.
5.  Test on a recoverable test device before distributing a build.

Never assume that a layout from one Xiaomi device is valid for another.

## Testing checklist

Before publishing a change, check:

-   [ ] The application starts with `npm run dev`.
-   [ ] Presets load and preview correctly.
-   [ ] Valid 1080 × 2400 BMP files are accepted.
-   [ ] Invalid formats and dimensions are rejected gracefully.
-   [ ] Boot artwork is written to the intended slots.
-   [ ] Fastboot artwork is written to the intended slot.
-   [ ] The generated `logo.img` has the expected size.
-   [ ] The flashable ZIP contains the expected files and installation
    script.
-   [ ] The generated package is tested only on a confirmed compatible
    device.
-   [ ] `npm run lint` completes successfully.
-   [ ] `npm run build` completes successfully.

------------------------------------------------------------------------

# Troubleshooting

### `node` or `npm` is not recognized

Node.js is not installed correctly or its installation directory is not
on your system's PATH. Install a supported Node.js release, reopen the
terminal, and check:

``` bash
node --version
npm --version
```

### Vite reports an unsupported Node.js version

Install Node.js `20.19+` or `22.12+` (or a newer supported release),
then reinstall dependencies if necessary.

### Dependencies fail to install

Try a clean install:

``` bash
rm -rf node_modules
npm ci
```

On Windows Command Prompt, use:

``` bat
rmdir /s /q node_modules
npm ci
```

If the lockfile is missing or has intentionally changed, use
`npm install` instead of `npm ci`.

### The development server's port is already in use

Vite may offer another available port automatically. You can also choose
one explicitly:

``` bash
npm run dev -- --port 5174
```

### An image is rejected

Confirm that the file is a real BMP image and that its dimensions are
exactly `1080 × 2400` pixels. Export it again from an image editor if
necessary.

### The generated file does not work on a device

Do not repeatedly flash it. First verify the exact device variant,
firmware, base logo image, partition layout, and package compatibility.
Restore only with a known-good device-specific method.

### The page works locally but not after deployment

Check the hosting provider's static-site configuration, the Vite `base`
setting, and whether all required public assets are included in the
deployment. Confirm that the deployed build was generated with
`npm run build`.

------------------------------------------------------------------------

# Contributing

Contributions, bug reports, and improvements are welcome.

1.  Fork the repository.

2.  Create a feature branch:

    ``` bash
    git checkout -b feature/your-feature-name
    ```

3.  Make your changes.

4.  Run the checks:

    ``` bash
    npm run lint
    npm run build
    ```

5.  Commit your work:

    ``` bash
    git add .
    git commit -m "Describe your changes"
    ```

6.  Push your branch and open a Pull Request against the repository's
    production branch.

For bug reports, include:

-   Device model and codename (if the issue concerns flashing).
-   Browser and operating system.
-   Steps to reproduce the issue.
-   Relevant console or recovery logs, with personal information
    removed.
-   Whether the issue occurs with a preset or a custom image.

Do not attach private data, account credentials, or unrelated personal
files to an issue.

------------------------------------------------------------------------

# Disclaimer

**Use this tool and its generated files at your own risk.**

Boot logo and partition modification is an advanced device-customization
activity. An incompatible image, incorrect partition layout, faulty ZIP,
interrupted installation, or unsupported firmware may cause boot
problems or require device recovery. The developer is not responsible
for device damage, data loss, warranty implications, or other issues
arising from the use of this project.

-   This project is independent and is not affiliated with Xiaomi.
-   Xiaomi, Redmi, and related names are trademarks of their respective
    owners.
-   Compatibility is limited to device variants and layouts that have
    been specifically verified.
-   A successful build or generated ZIP does not guarantee that a
    package is safe for every device.
-   Always maintain a backup and a recovery plan.

If you are unsure about a flashing step, do not proceed.

------------------------------------------------------------------------

# License

Check the repository for a `LICENSE` file before reusing, modifying, or
redistributing this project. If no license is present, the source code
is not automatically granted an open-source license merely because the
repository is public.

------------------------------------------------------------------------

## Author

**Arun Shaw**

-   GitHub: [@Arun-ez](https://github.com/Arun-ez)
-   Website: [arunshaw.in](https://www.arunshaw.in)
-   Project: [Sweet Bootlogo
    Studio](https://sweet-bootlogo-studio.arunshaw.in/)

If you find this project useful, consider starring the repository and
sharing feedback through GitHub Issues.

------------------------------------------------------------------------

```{=html}
<p align="center">
```
Made with care for the Xiaomi customization community.
```{=html}
</p>
```
