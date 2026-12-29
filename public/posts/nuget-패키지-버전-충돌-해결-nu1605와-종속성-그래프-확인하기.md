# NuGet 패키지 버전 충돌 해결: NU1605와 종속성 그래프 확인하기

## 증상과 오류 메시지

NuGet 패키지를 추가하거나 버전을 올린 뒤 `dotnet restore` 또는 빌드에서 복원이 실패하거나 경고가 오류로 바뀌는 경우가 있습니다. 대표적인 메시지는 `Detected package downgrade`와 `NU1605`이며, 프로젝트가 직접 요청한 버전과 다른 패키지가 요구하는 버전이 다를 때 나타날 수 있습니다.

다음처럼 같은 패키지를 서로 다른 경로에서 요구하는 로그라면, 패키지 ID뿐 아니라 각 경로에 적힌 버전과 `>=` 같은 제약도 함께 살펴보세요. NuGet은 의존성 그래프에서 실제로 선택한 버전을 보여 주므로, 경고 문구의 앞뒤 경로가 원인 추적의 출발점입니다.

```text
warning NU1605: Detected package downgrade: PackageB from 4.0.0 to 3.5.0.
  Project -> PackageA 4.0.0 -> PackageB (>= 4.0.0)
  Project -> PackageB (>= 3.5.0)
```

`NU1605`는 NuGet 문서에서 패키지 다운그레이드 경고로 설명합니다. 프로젝트가 경고를 오류로 취급하도록 설정되어 있으면, 복원 경고가 빌드 실패로 보일 수 있습니다. 이 오류 코드의 의미와 예시는 [NuGet Warning NU1605](https://learn.microsoft.com/en-us/nuget/reference/errors-and-warnings/nu1605)에서 확인할 수 있습니다.

## 원인: 직접 참조가 전이적 요구보다 우선될 수 있습니다

NuGet 패키지는 다른 패키지를 의존성으로 포함할 수 있어, 프로젝트 파일에 직접 적은 항목만으로 전체 버전 구성을 판단하기 어렵습니다. 이처럼 다른 패키지를 통해 따라오는 항목을 전이적 종속성이라고 하며, 여러 경로가 동일한 패키지 ID를 요구하면 NuGet이 하나의 버전을 선택해야 합니다.

![NuGet package version conflict 해결 기술 다이어그램](/images/posts/nuget-패키지-버전-충돌-해결-nu1605와-종속성-그래프-확인하기-00-generated.svg)

`PackageReference` 형식에서는 같은 하위 그래프에 직접 참조가 있으면 NuGet의 **direct-dependency-wins** 규칙에 따라 그 직접 참조가 우선될 수 있습니다. 따라서 직접 선언한 버전이 어떤 상위 패키지가 요구하는 버전보다 낮으면 다운그레이드 경고가 발생할 수 있습니다. 단순히 “NuGet이 최신 버전을 고른다”고 가정하지 말고, 실제 참조 경로를 확인해야 합니다. 규칙의 동작과 제약은 [NuGet 패키지 종속성 해결](https://learn.microsoft.com/en-us/nuget/consume-packages/dependency-resolution)에 설명되어 있습니다.

버전 요구가 양립할 수 없는 경우도 있습니다. 예를 들어 한 패키지는 특정 버전을 정확히 요구하고 다른 패키지는 그보다 높은 버전을 요구한다면, 무조건 참조 하나를 추가하는 것으로 해결된다고 볼 수 없습니다. 먼저 어떤 패키지가 어떤 제약을 선언했는지 확인하고, 상위 패키지의 호환 버전이나 대체 패키지가 있는지 검토하세요.

## 확인 명령어와 로그 읽기

우선 복원을 실행해 현재 설정과 패키지 원본을 기준으로 오류를 다시 확인합니다. 솔루션이 여러 프로젝트로 구성되어 있다면 문제가 발생한 프로젝트의 `.csproj`와 대상 프레임워크를 함께 기록해 두면, 다른 프로젝트의 참조와 혼동하는 일을 줄일 수 있습니다.

```bash
dotnet restore
```

그다음 최상위 패키지뿐 아니라 전이적 종속성까지 출력합니다. 아래 명령은 .NET 9 SDK 이하에서 사용하는 형태이고, `.NET` 10부터는 문서에 안내된 명사 우선 명령 형태를 사용할 수 있습니다. SDK별 명령 구문은 [dotnet package list 명령](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-package-list)에서 확인하세요.

```bash
dotnet list package --include-transitive
```

출력에서 충돌한 패키지 ID를 찾고, 어느 최상위 패키지가 해당 항목을 끌어왔는지 따라가세요. 이어서 프로젝트의 `<PackageReference>` 항목, `Directory.Packages.props` 같은 중앙 버전 관리 파일, 그리고 복원 로그의 요구 버전을 대조합니다. 중앙 관리 파일을 쓰지 않는 프로젝트라면 `.csproj`가 직접 버전 선언의 주요 확인 지점입니다.

## 해결 절차: 요구 버전과 선언 위치를 맞춥니다

1. 오류에 나온 패키지 ID와 각 참조 경로를 확인합니다. 특히 직접 선언한 버전이 더 낮은지, 의존 패키지가 요구하는 버전이 더 높은지 비교합니다.
2. 해당 패키지의 상위 의존성이 요구하는 버전이 프로젝트와 호환되는지 확인합니다. 호환된다면 프로젝트가 직접 그 버전을 참조하도록 조정하는 방식을 검토합니다. NuGet의 NU1605 해결 안내도 경고를 낸 프로젝트에 더 높은 버전의 패키지 참조를 추가하는 예를 제시합니다.
3. 중앙 패키지 관리(CPM)를 사용하는 경우 버전 선언 위치가 `Directory.Packages.props`인지 확인합니다. CPM에서는 보통 프로젝트의 `<PackageReference>`와 중앙 파일의 `<PackageVersion>` 선언을 맞춰 관리합니다.
4. 버전을 수정한 뒤 복원과 빌드를 다시 실행하고, 경고가 사라졌는지뿐 아니라 실행 시 필요한 동작도 확인합니다.

일반적인 `PackageReference` 프로젝트에서는 다음처럼 직접 참조 버전을 조정할 수 있습니다. 아래 버전 숫자는 형식 예시이므로, 실제로는 의존성 그래프와 사용 중인 대상 프레임워크에 맞는 호환 버전을 선택해야 합니다.

```xml
<ItemGroup>
  <PackageReference Include="PackageB" Version="4.0.0" />
</ItemGroup>
```

중앙 패키지 관리를 쓰는 프로젝트라면 버전을 중앙 파일에 두고, 프로젝트 참조에는 버전을 중복 선언하지 않는 형태를 확인합니다. CPM 사용 여부와 저장소 내 실제 설정에 맞춰 적용해야 합니다.

```xml
<!-- Directory.Packages.props -->
<ItemGroup>
  <PackageVersion Include="PackageB" Version="4.0.0" />
</ItemGroup>
```

```xml
<!-- Project.csproj -->
<ItemGroup>
  <PackageReference Include="PackageB" />
</ItemGroup>
```

## 흔한 실수

첫 번째 실수는 경고를 없애기 위해 버전을 무작정 올리거나 내리는 것입니다. 패키지의 요구 조건을 만족하더라도 API 변경이나 런타임 동작 차이가 남을 수 있으므로, 직접 참조 버전만 바꾸지 말고 관련 의존 경로와 애플리케이션 테스트 결과를 함께 확인하세요.

두 번째는 경고 억제부터 적용하는 것입니다. `NU1605`를 무시하면 실제로 낮은 버전이 선택된 상태를 놓칠 수 있고, NuGet 문서도 이 경우 런타임 문제 가능성을 언급합니다. 먼저 어떤 버전을 선택할지 바로잡고, 억제는 조직의 예외 정책에 따라 필요한 이유가 확인된 경우에만 검토하는 편이 안전합니다.

세 번째는 CPM을 쓰면서 버전 선언 위치를 혼합하는 것입니다. 중앙 관리가 설정된 프로젝트에서 `<PackageReference>`에 `Version`을 직접 넣으면 CPM 규칙과 맞지 않을 수 있고, 반대로 참조 항목에 버전이 없는데 중앙 파일에 대응하는 버전 항목도 없으면 별도의 오류가 발생할 수 있습니다. 프로젝트 파일과 중앙 파일을 한 쌍으로 살펴보세요.

## 재발 방지

패키지 업데이트는 한 번에 여러 개를 변경하기보다 관련 패키지 묶음과 대상 프레임워크를 확인하며 진행하세요. 변경 전후에 복원 결과와 전이적 패키지 목록을 비교하면, 직접 선언하지 않은 종속성이 바뀌었는지도 파악하기 쉽습니다.

팀에서 CPM을 사용하는 경우 공통 버전 선언을 한곳에서 관리하고, 코드 리뷰에서 패키지 ID별 변경 이유와 호환성 확인 결과를 남기는 방식이 유용합니다. 특히 다운그레이드 경고를 오류로 취급하는 빌드 설정이 있다면, 경고 억제보다 버전 그래프를 정리하는 것을 우선하는 규칙을 공유해 두세요.

마지막으로 로컬에서 복원이 성공했다는 사실만으로 모든 실행 환경의 문제가 해결되었다고 단정하지 마세요. CI와 개발 환경에서 같은 솔루션·설정으로 복원과 테스트를 수행하고, 런타임에서 필요한 기능이 동작하는지 검증하면 버전 충돌이 조용히 남는 위험을 줄일 수 있습니다.

## 참고한 자료

- [NuGet Warning NU1605](https://learn.microsoft.com/en-us/nuget/reference/errors-and-warnings/nu1605)
- [NuGet Package Dependency Resolution](https://learn.microsoft.com/en-us/nuget/consume-packages/dependency-resolution)
- [dotnet package list command - .NET CLI](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-package-list)
- [NuGet Error NU1008](https://learn.microsoft.com/en-us/nuget/reference/errors-and-warnings/nu1008)
- [NuGet Error NU1010](https://learn.microsoft.com/en-us/nuget/reference/errors-and-warnings/nu1010)
