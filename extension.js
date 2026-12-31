import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Shell from 'gi://Shell';
import St from 'gi://St';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as Util from 'resource:///org/gnome/shell/misc/util.js';
import * as Config from 'resource:///org/gnome/shell/misc/config.js';

import * as Constants from './constants.js';
import * as Selection from './selection.js';

import {Extension, gettext as _} from 'resource:///org/gnome/shell/extensions/extension.js';

const MenuButton = GObject.registerClass(
class LogoMenuMenuButton extends PanelMenu.Button {
    _init(extension) {
        super._init(0.5, 'LogoMenu');
        this._extension = extension;
        this._settings = extension.getSettings();

        // Icon
        this.icon = new St.Icon({
           style_class: 'menu-button',
        });
        
        this._settings.connectObject('changed::hide-icon-shadow', () => this.hideIconShadow(), this);
        this._settings.connectObject('changed::menu-button-icon-image', () => this.setIconImage(), this);
        this._settings.connectObject('changed::symbolic-icon', () => this.setIconImage(), this);
        this._settings.connectObject('changed::use-custom-icon', () => this.setIconImage(), this);
        this._settings.connectObject('changed::custom-icon-path', () => this.setIconImage(), this);
        this._settings.connectObject('changed::menu-button-icon-size', () => this.setIconSize(), this);
	
	this.hideIconShadow();
        this.setIconImage();
        this.setIconSize();
        this.add_child(this.icon);

        // Menu
        for (const key of [
            'hide-softwarecentre', 'show-power-options', 'hide-forcequit',
            'show-lockscreen', 'show-activities-button', 'menu-button-terminal',
            'menu-button-software-center', 'menu-button-edge', 'menu-button-vscode',
            'menu-button-azurevpn',
        ]) {
            this._settings.connectObject(`changed::${key}`, () => this._displayMenuItems(), this);
        }
        this._appSystem = Shell.AppSystem.get_default();
        this._appSystem.connectObject('installed-changed', () => this._displayMenuItems(), this);
        this._displayMenuItems();

        // GNOME 50+ otherwise consumes pointer events in the parent's ClickGesture.
        this._clickGesture?.set_enabled(false);
        this.connect('destroy', () => this._selection?.stop());
    }

    _addDesktopApp(name, id) {
        const app = this._appSystem.lookup_app(id);
        if (app)
            this.menu.addAction(name, () => app.activate());
    }

    _addCommandItem(name, commandLine) {
        if (!commandLine.trim())
            return;

        let argv;
        try {
            [, argv] = GLib.shell_parse_argv(commandLine);
        } catch {
            // Preferences can contain an incomplete command while being edited.
            return;
        }
        if (argv[0] && GLib.find_program_in_path(argv[0]))
            this.menu.addAction(name, () => Util.spawn(argv));
    }

    _displayMenuItems() {
        const showPowerOptions = this._settings.get_boolean('show-power-options');
        const showForceQuit = !this._settings.get_boolean('hide-forcequit');
        const showLockScreen = this._settings.get_boolean('show-lockscreen');
        const showSoftwareCenter = !this._settings.get_boolean('hide-softwarecentre');
        const showActivitiesButton = this._settings.get_boolean('show-activities-button');

        this.menu.removeAll();

        this.menu.addAction(_('All Apps'), () => this._showAppGrid());

        if (showActivitiesButton)
            this.menu.addAction(_('Activities'), () => this._overviewToggle());

        this._addDesktopApp(_('Snow Manager'), 'org.frostyard.ChairLift.desktop');
        const hasSettings = GLib.find_program_in_path('gnome-control-center');
        if (hasSettings)
            this.menu.addAction(_('Settings'), () => Util.spawn(['gnome-control-center']));

        // Read the command even when hidden so Gio.Settings emits its change signal.
        const storeCommand = this._settings.get_string('menu-button-software-center');
        if (showSoftwareCenter) {
            if (storeCommand.trim() === '/usr/libexec/bazaar-helper') {
                // The old default helper installs Bazaar if missing. Only launch
                // an installed copy here (including a per-user installation).
                this._addDesktopApp(_('App Store'), 'io.github.kolunmi.Bazaar.desktop');
            } else {
                this._addCommandItem(_('App Store'), storeCommand);
            }
        }

        this._addCommandItem(_('Files'), 'nautilus');
        this._addCommandItem(_('Terminal'), this._settings.get_string('menu-button-terminal'));

        this._addCommandItem(_('Microsoft Edge'), this._settings.get_string('menu-button-edge'));
        this._addCommandItem(_('Visual Studio Code'), this._settings.get_string('menu-button-vscode'));
        this._addCommandItem(_('Azure VPN Client'), this._settings.get_string('menu-button-azurevpn'));

        if (showForceQuit) {
            this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
            this.menu.addAction(_('Force Quit App'), () => this._forceQuit());
        }

        if (showPowerOptions) {
            this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
            this.menu.addAction(_('Sleep'), () => this._sleep());
            this.menu.addAction(_('Restart...'), () => this._restart());
            this.menu.addAction(_('Shut Down...'), () => this._shutdown());
            this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

            if (showLockScreen)
                this.menu.addAction(_('Lock Screen'), () => this._lockScreen());

            this.menu.addAction(_('Log Out...'), () => this._logOut());
        } else if (!showPowerOptions && showLockScreen) {
            this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
            this.menu.addAction(_('Lock Screen'), () => this._lockScreen());
        }

        const browser = Gio.AppInfo.get_default_for_uri_scheme('https');
        if (browser || hasSettings)
            this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

        if (browser)
            this.menu.addAction(_('Help'), () => Gio.AppInfo.launch_default_for_uri(
                'https://frostyard.org/docs/', global.create_app_launch_context(0, -1)));
        if (hasSettings)
            this.menu.addAction(_('About'), () => this._aboutThisDistro());
    }

    vfunc_event(event) {
        const type = event.type();
        if (type === Clutter.EventType.BUTTON_PRESS &&
            event.get_button() === this._settings.get_int('menu-button-icon-click-type')) {
            this.menu.close();
            this._overviewToggle();
            return Clutter.EVENT_STOP;
        }

        if (this._clickGesture &&
            (type === Clutter.EventType.BUTTON_PRESS || type === Clutter.EventType.TOUCH_BEGIN)) {
            this.menu?.toggle();
            return Clutter.EVENT_STOP;
        }

        // Only older Shells implement the parent's event handler.
        if (!this._clickGesture)
            return super.vfunc_event(event);
        return Clutter.EVENT_PROPAGATE;
    }

    _aboutThisDistro() {
        const gnomeMajorVersion = parseInt(Config.PACKAGE_VERSION.toString().split('.')[0]);
        if (gnomeMajorVersion >= 46) {
            Util.spawn(['gnome-control-center', 'system', 'about']);
        } else {
            Util.spawn(['gnome-control-center', 'info-overview']);
        }
    }

    _overviewToggle() {
        Main.overview.toggle();
    }

    _showAppGrid() {
        // Release the menu grab before the overview tries to take its own.
        this.menu.close();
        if (Main.overview.visible)
            Main.overview.dash.showAppsButton.checked = true;
        else
            Main.overview.showApps();
    }

    _sleep() {
        Util.spawn(['systemctl', 'suspend']);
    }

    _restart() {
        Util.spawn(['gnome-session-quit', '--reboot']);
    }

    _shutdown() {
        Util.spawn(['gnome-session-quit', '--power-off']);
    }

    _lockScreen() {
        Util.spawn(['loginctl', 'lock-session']);
    }

    _logOut() {
        Util.spawn(['gnome-session-quit', '--logout']);
    }

    _forceQuit() {
        this._selection?.stop();
        this._selection = new Selection.SelectionWindow();
        this._selection.connect('stop', () => { this._selection = null; });
    }

    setIconImage() {
        const iconIndex = this._settings.get_int('menu-button-icon-image');
        const isSymbolic = this._settings.get_boolean('symbolic-icon');
        const useCustomIcon = this._settings.get_boolean('use-custom-icon');
        const customIconPath = this._settings.get_string('custom-icon-path');
        let isStartHereSymbolic = false;
        let iconPath;
        let notFound = false;

        if (useCustomIcon && customIconPath !== '') {
            iconPath = customIconPath;
        } else if (isSymbolic) {
            if (Constants.SymbolicDistroIcons[iconIndex] !== undefined) {
                isStartHereSymbolic = Constants.SymbolicDistroIcons[iconIndex].PATH === 'start-here-symbolic';
                iconPath = this._extension.path + Constants.SymbolicDistroIcons[iconIndex].PATH;
            } else {
                notFound = true;
            }
        } else {
            if (Constants.ColouredDistroIcons[iconIndex] !== undefined) {
                iconPath = this._extension.path + Constants.ColouredDistroIcons[iconIndex].PATH;
            } else {
                notFound = true;
            }
        }

        if (notFound) {
            iconPath = 'start-here-symbolic';
            this._settings.set_boolean('symbolic-icon', true);
            this._settings.set_int('menu-button-icon-image', 0);
        }

        const fileExists = GLib.file_test(iconPath, GLib.FileTest.IS_REGULAR);

        const icon = isStartHereSymbolic || !fileExists ? 'start-here-symbolic' : iconPath;

        this.icon.gicon = Gio.icon_new_for_string(icon);
    }
    setIconSize() {
        const iconSize = this._settings.get_int('menu-button-icon-size');
        this.icon.icon_size = iconSize;
    }
    
    hideIconShadow() {
    	const iconShadow = this._settings.get_boolean('hide-icon-shadow');
    	
        if(!iconShadow){
            this.icon.add_style_class_name('system-status-icon'); 
        } else {
            this.icon.remove_style_class_name('system-status-icon');
        }
    }
});

export default class LogoMenu extends Extension {
    enable() {
        this.settings = this.getSettings();

        this.settings.connectObject('changed::show-activities-button',
            () => this._setActivitiesVisibility(), this);

        this._setActivitiesVisibility();

        const indicator = new MenuButton(this);
        Main.panel.addToStatusArea('LogoMenu', indicator, 0, 'left');
    }

    disable() {
        if (!Main.sessionMode.isLocked)
            Main.panel.statusArea.activities?.container.show();

        Main.panel.statusArea['LogoMenu'].destroy();
    }

    _setActivitiesVisibility() {
        const showActivitiesButton = this.settings.get_boolean('show-activities-button');
        const activitiesButton = Main.panel.statusArea['activities'];

        if (!activitiesButton)
            return;

        if (showActivitiesButton)
            activitiesButton.container.show();
        else
            activitiesButton.container.hide();
    }
}
