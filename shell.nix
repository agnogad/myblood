{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  name = "myblood-nixos";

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
    ]}:''${LD_LIBRARY_PATH:-}"
  '';
}
