workspace "renpy-language-server-com"
    architecture "x86_64"
    configurations { "Debug", "Release" }

    startproject "renpy-language-server-com"

-- =========================================================
-- LANGUAGE SERVER
-- =========================================================

project "renpy-language-server-com"
    kind "ConsoleApp"
    dotnetframework "net10.0"
    location "renpy-language-server"
    language "C#"

    targetdir "bin/%{cfg.buildcfg}"
    objdir "obj/%{cfg.buildcfg}"

    files {
        "%{prj.name}/src/**.cs"
    }

    nuget {}

    links {
        "renpy-language-server-core"
    }

    vsprops {
        PublishSingleFile = "true",
        SelfContained = "true",
        IncludeNativeLibrariesForSelfExtract = "true",
        PublishTrimmed = "true",
        Nullable = "enable"
    }

    postbuildcommands {
        "{COPY} %{cfg.buildtarget.abspath} %{wks.location}/renpy-language-server-tests/"
    }

    filter "configurations:Debug"
        defines { "DEBUG" }
        optimize "Off"

    filter "configurations:Release"
        symbols "Off"
        defines { "NDEBUG" }
        optimize "On"

    filter {}

-- =========================================================
-- CORE LIBRARY
-- =========================================================

project "renpy-language-server-core"
    kind "SharedLib"
    dotnetframework "net10.0"
    location "renpy-language-server-core"
    language "C#"

    targetdir "bin/%{cfg.buildcfg}"
    objdir "obj/%{cfg.buildcfg}"

    files {
        "%{prj.name}/src/**.cs"
    }

    nuget {}

    vsprops {
        Nullable = "enable"
    }

    filter "configurations:Debug"
        defines { "DEBUG" }
        optimize "Off"

    filter "configurations:Release"
        symbols "Off"
        defines { "NDEBUG" }
        optimize "On"

    filter {}

-- =========================================================
-- TESTS
-- =========================================================

project "renpy-language-server.Tests"
    kind "ConsoleApp"
    dotnetframework "net10.0"
    location "renpy-language-server-tests"
    language "C#"

    targetdir "bin/%{cfg.buildcfg}"
    objdir "obj/%{cfg.buildcfg}"

    files {
        "renpy-language-server-tests/src/**.cs"
    }

    nuget {
        "MSTest:4.2.2"
    }

    links {
        "renpy-language-server-com",
        "renpy-language-server-core"
    }

    vsprops {
        Nullable = "enable"
    }

    filter "configurations:Debug"
        defines { "DEBUG" }
        optimize "Off"

    filter "configurations:Release"
        symbols "Off"
        defines { "NDEBUG" }
        optimize "On"

    filter {}