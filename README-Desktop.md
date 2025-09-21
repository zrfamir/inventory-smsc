# Inventory Manager Desktop App

## Quick Start

### Development Mode
```bash
npm install
npm run electron
```
This starts both the Vite dev server and Electron in development mode.

### Building for Production
```bash
npm run build:electron
```
Creates distributable packages in the `dist-electron` folder.

## Desktop Features

### Enhanced Excel Export
- **Native File Dialogs**: Choose exactly where to save your Excel files
- **Auto-Save to Documents**: One-click save to `Documents/InventoryManager/` folder
- **Keyboard Shortcuts**: 
  - `Ctrl+E` (Cmd+E on Mac): Export complete data
  - `Ctrl+Shift+E`: Export inventory only
  - `Ctrl+I`: Import Excel file

### File Management
- Direct access to your PC's file system
- Organized folder structure in Documents
- Timestamped file names to prevent overwrites
- Native OS file associations

### Application Menu
- **File Menu**: Export/Import shortcuts
- **View Menu**: Zoom, reload, developer tools
- **Window Menu**: Standard window controls

## File Structure
- **Documents/InventoryManager/**: Auto-save location
- **Export Options**: Complete data (5 sheets), Inventory only, Activity logs
- **Import Support**: Excel (.xlsx, .xls) and CSV files

## Technical Details
- Built with Electron for cross-platform desktop support
- Native file system integration
- Enhanced security with controlled file access
- Automatic updates support (configurable)

## Platform Support
- Windows 10/11
- macOS 10.14+
- Linux (Ubuntu 18.04+, Fedora 28+)

## Development
The app runs your existing React inventory manager in a native desktop wrapper, providing:
- Better file management
- OS integration
- Native menus and shortcuts
- Professional desktop experience

For web deployment, the same codebase works without any desktop-specific features.