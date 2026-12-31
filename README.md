# Logo Menu

This is Frostyard's fork of Logomenu; see [FROSTYARD.md](FROSTYARD.md) for
how it differs from upstream.


Upstream menu (the Snow menu differs):

<img src="https://github.com/Aryan20/Logomenu/blob/main/screenshots/screenshot2.png" width=410>

<br>

## Upstream preference window (Version 21)

<img src="https://github.com/Aryan20/Logomenu/blob/main/screenshots/45_1.png" width=370>
<img src="https://github.com/Aryan20/Logomenu/blob/main/screenshots/45_2.png" width=370>
<img src="https://github.com/Aryan20/Logomenu/blob/main/screenshots/45_3.png" width=370>

## Legacy preference GNOME 3.xx (Till version 18)

<img src="https://github.com/Aryan20/Logomenu/blob/main/screenshots/screenshot1.png" width=250>

Quick access menu for the GNOME panel with options that help ease the workflow for newcomers and power users alike and gives a great logo that you can switch to your liking to match your distro or add something your own.

Similar to the Apple Menu found on MacOS.

Join the matrix room for the latest news and releases and/or for suggestions: [click here](https://matrix.to/#/#logo-menu:matrix.org)


## Snow menu

- **Snow Manager** opens the installed Snow Manager app.
- **Settings** opens GNOME Settings.
- **App Store** opens the installed Bazaar app with the default configuration.
- **Files** opens Nautilus.
- **Terminal** opens the configured terminal (Ptyxis on trixie, Igloo on forky).
- **Help** opens [Snow documentation](https://frostyard.org/docs/) in your browser.
- **About** opens GNOME Settings' system information panel.

App entries require their desktop launcher or executable. You can still change
or hide App Store, change the Terminal command, and configure Microsoft Edge,
Visual Studio Code, and Azure VPN Client with your own launch commands. The
Activities toggle and icon shortcut, Force Quit App, power and lock options are
unchanged. App Grid is available through the GNOME overview, not the logo menu.
Bold Brew, DistroShelf, Extension Manager and System Monitor are no longer in
the menu; this change does not uninstall them.

fork of [Tofu Menu by tofutech](https://github.com/tofutech/tofumenu)

Version 19 and higher are compatible with and tested on GNOME 45

Version 18 is compatible with and tested on GNOME 44, 43, 42, 41, 40, 3.xx

Note - 
1) Some icons can get changed due to Icon Pack used, particularly due to Icon packs primarily developed for KDE in mind.

2) If you want something changed or want a specific feature then open a issue or comment if a similar one already exists.

3) To launch flatpak applications, use the ```flatpak run <Application ID>``` command where "Application ID" can be found using ```flatpak list``` in terminal


## Installation

*  Via **Gnome Extensions**

Available on the [GNOME Extensions Store](https://extensions.gnome.org/extension/4451/logo-menu/)
 
[<img src="https://github.com/Aryan20/Logomenu/assets/34372791/b6a10e3e-02ec-4573-b5d1-9a14f98e827c" width=250>](https://extensions.gnome.org/extension/4451/logo-menu/)


* Manual : Grab the latest release and unzip to `.local/share/gnome-shell/extensions/logomenu@aryan_k/`

**or**

use GNU make:

    make install

To just pack/build the extension without installation

    make build


***

## How to contribute?
Firstly check out the contribution guidelines by [clicking here](https://github.com/Aryan20/Logomenu/blob/main/CONTRIBUTION.md)

If you are new to GNOME Extensions, then check out the resources provided in - [LEARNING_RESOURCES.md](https://github.com/Aryan20/Logomenu/blob/main/LEARNING_RESOURCES.md)

## Credits
Original extension creator and all the [contributors](https://github.com/Aryan20/Logomenu/graphs/contributors).


## Donations
You can donate by using the GitHub sponsor button.

### Legal disclaimer for brand icons and trademarks..


*" All brand icons are trademarks of their respective owners. The use of these trademarks does not indicate endorsement of the trademark holder by Logo Menu project, nor vice versa. Please do not use brand logos for any purpose except to represent the company, product, or service to which they refer. "*
