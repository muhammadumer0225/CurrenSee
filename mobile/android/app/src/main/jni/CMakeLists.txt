cmake_minimum_required(VERSION 3.13)
set(CMAKE_OBJECT_PATH_MAX 100)
project(appmodules)

set(CMAKE_SHARED_LINKER_FLAGS "${CMAKE_SHARED_LINKER_FLAGS} -lc++_shared")

include(${REACT_ANDROID_DIR}/cmake-utils/ReactNative-application.cmake)
