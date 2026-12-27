{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  name = "myblood-nixos-webview";

  buildInputs = with pkgs; [
    clang
    pkg-config
    wayland
    libxkbcommon
    libxcb
    freetype
    harfbuzz
    fontconfig
    dbus
    wgpu-native
    vulkan-loader
    gtk3
    webkitgtk_4_1
  ];

  shellHook = ''
    export MYBLOOD_NIX_WGPU_INCLUDE="${pkgs.wgpu-native}/include"
    export MYBLOOD_NIX_WGPU_LIB="${pkgs.wgpu-native}/lib"
    export LD_LIBRARY_PATH="/run/opengl-driver/lib:${pkgs.lib.makeLibraryPath [
      pkgs.wayland
      pkgs.libxkbcommon
      pkgs.libxcb
      pkgs.freetype
      pkgs.harfbuzz
      pkgs.fontconfig
      pkgs.dbus
      pkgs.wgpu-native
      pkgs.vulkan-loader
      pkgs.gtk3
      pkgs.webkitgtk_4_1
    ]}:''${LD_LIBRARY_PATH:-}"
  '';
}
