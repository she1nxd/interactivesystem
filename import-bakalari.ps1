$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

if (-not ("LocalSqliteDatabase" -as [type])) {
  Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

public sealed class LocalSqliteDatabase : IDisposable
{
    [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
    private delegate int RowCallback(IntPtr argument, int columnCount, IntPtr values, IntPtr names);

    [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl, EntryPoint = "sqlite3_open")]
    private static extern int Open(IntPtr filename, out IntPtr database);

    [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl, EntryPoint = "sqlite3_exec")]
    private static extern int ExecuteNative(IntPtr database, IntPtr sql, RowCallback callback, IntPtr argument, out IntPtr errorMessage);

    [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl, EntryPoint = "sqlite3_close")]
    private static extern int CloseNative(IntPtr database);

    [DllImport("winsqlite3.dll", CallingConvention = CallingConvention.Cdecl, EntryPoint = "sqlite3_free")]
    private static extern void FreeNative(IntPtr value);

    private IntPtr database;

    public LocalSqliteDatabase(string path)
    {
        IntPtr filename = ToUtf8(path);
        try
        {
            int result = Open(filename, out database);
            if (result != 0)
                throw new InvalidOperationException("Could not open the local SQLite database. SQLite error " + result + ".");
        }
        finally
        {
            Marshal.FreeHGlobal(filename);
        }
    }

    public void Execute(string sql)
    {
        IntPtr statement = ToUtf8(sql);
        IntPtr errorMessage;
        try
        {
            int result = ExecuteNative(database, statement, null, IntPtr.Zero, out errorMessage);
            ThrowOnError(result, errorMessage);
        }
        finally
        {
            Marshal.FreeHGlobal(statement);
        }
    }

    public List<Dictionary<string, string>> Query(string sql)
    {
        List<Dictionary<string, string>> rows = new List<Dictionary<string, string>>();
        RowCallback callback = delegate(IntPtr argument, int columnCount, IntPtr values, IntPtr names)
        {
            Dictionary<string, string> row = new Dictionary<string, string>();
            for (int index = 0; index < columnCount; index++)
            {
                IntPtr name = Marshal.ReadIntPtr(names, index * IntPtr.Size);
                IntPtr value = Marshal.ReadIntPtr(values, index * IntPtr.Size);
                row[FromUtf8(name)] = FromUtf8(value);
            }
            rows.Add(row);
            return 0;
        };

        IntPtr statement = ToUtf8(sql);
        IntPtr errorMessage;
        try
        {
            int result = ExecuteNative(database, statement, callback, IntPtr.Zero, out errorMessage);
            ThrowOnError(result, errorMessage);
        }
        finally
        {
            GC.KeepAlive(callback);
            Marshal.FreeHGlobal(statement);
        }
        return rows;
    }

    private static IntPtr ToUtf8(string value)
    {
        byte[] bytes = Encoding.UTF8.GetBytes(value + "\0");
        IntPtr pointer = Marshal.AllocHGlobal(bytes.Length);
        Marshal.Copy(bytes, 0, pointer, bytes.Length);
        return pointer;
    }

    private static string FromUtf8(IntPtr pointer)
    {
        if (pointer == IntPtr.Zero)
            return null;

        int length = 0;
        while (Marshal.ReadByte(pointer, length) != 0)
            length++;

        byte[] bytes = new byte[length];
        Marshal.Copy(pointer, bytes, 0, length);
        return Encoding.UTF8.GetString(bytes);
    }

    private static void ThrowOnError(int result, IntPtr errorMessage)
    {
        if (result == 0)
            return;

        string message = FromUtf8(errorMessage);
        if (errorMessage != IntPtr.Zero)
            FreeNative(errorMessage);
        throw new InvalidOperationException("SQLite error " + result + ": " + message);
    }

    public void Dispose()
    {
        if (database != IntPtr.Zero)
        {
            CloseNative(database);
            database = IntPtr.Zero;
        }
    }
}
'@
}

function ConvertTo-SqlLiteral {
  param([AllowNull()][string]$Value)

  if ($null -eq $Value) {
    return "NULL"
  }
  return "'" + $Value.Replace("'", "''") + "'"
}

$baseUrl = "https://bakalari.spssol.cz/bakaweb/timetable/public/Actual/room/"
$targets = @(
  [pscustomobject]@{ Code = "U11"; BakalariId = "02"; Floor = 1; Number = 1 },
  [pscustomobject]@{ Code = "U12"; BakalariId = "01"; Floor = 1; Number = 2 },
  [pscustomobject]@{ Code = "U13"; BakalariId = "03"; Floor = 1; Number = 3 },
  [pscustomobject]@{ Code = "U14"; BakalariId = "14"; Floor = 1; Number = 4 },
  [pscustomobject]@{ Code = "KOM1"; BakalariId = "0J"; Floor = 1; Number = 6 },
  [pscustomobject]@{ Code = "KOM2"; BakalariId = "1K"; Floor = 1; Number = 7 },
  [pscustomobject]@{ Code = "U21"; BakalariId = "06"; Floor = 2; Number = 1 },
  [pscustomobject]@{ Code = "U22"; BakalariId = "05"; Floor = 2; Number = 2 },
  [pscustomobject]@{ Code = "U23"; BakalariId = "04"; Floor = 2; Number = 3 },
  [pscustomobject]@{ Code = "U24"; BakalariId = "15"; Floor = 2; Number = 4 },
  [pscustomobject]@{ Code = "U25"; BakalariId = "17"; Floor = 2; Number = 5 }
)

$lessons = [System.Collections.Generic.List[object]]::new()
$periodNumbers = [System.Collections.Generic.List[int]]::new()
foreach ($room in $targets) {
  $url = $baseUrl + $room.BakalariId
  $page = Invoke-WebRequest -UseBasicParsing -Uri $url -Headers @{ "User-Agent" = "ClassroomAvailability/1.0" }
  $payload = [regex]::Match($page.Content, '(?s)const timetableData = (\{.*?\});\s*\r?\n')
  if (-not $payload.Success) {
    throw "Bakalari did not return timetable data for $($room.Code)."
  }

  $timetable = ConvertFrom-Json -InputObject $payload.Groups[1].Value
  if ($null -eq $timetable.Days) {
    throw "The timetable data for $($room.Code) is missing its days."
  }
  foreach ($period in $timetable.Hours) {
    $periodNumber = [int]$period.Caption
    if ($periodNumber -gt 0 -and -not $periodNumbers.Contains($periodNumber)) {
      $periodNumbers.Add($periodNumber)
    }
  }

  foreach ($day in $timetable.Days) {
    foreach ($hour in $day.Hours) {
      foreach ($atom in $hour.Atoms) {
        if ($null -eq $atom -or $atom.Type -ne "atom" -or $atom.Room -ne $room.Code) {
          continue
        }

        $dateMatch = [regex]::Match([string]$atom.Day, '(\d{1,2})\.(\d{1,2})\.(\d{4})')
        if (-not $dateMatch.Success -or [string]::IsNullOrWhiteSpace([string]$atom.Begin) -or [string]::IsNullOrWhiteSpace([string]$atom.End)) {
          continue
        }

        $date = [datetime]::new(
          [int]$dateMatch.Groups[3].Value,
          [int]$dateMatch.Groups[2].Value,
          [int]$dateMatch.Groups[1].Value
        ).ToString("yyyy-MM-dd", [Globalization.CultureInfo]::InvariantCulture)
        $startTime = ([TimeSpan]::Parse([string]$atom.Begin)).ToString("hh\:mm")
        $period = $timetable.Hours | Where-Object {
          ([TimeSpan]::Parse([string]$_.BeginTime)).ToString("hh\:mm") -eq $startTime
        } | Select-Object -First 1
        if ($null -eq $period) {
          throw "Could not map the lesson at $startTime in $($room.Code) to a timetable period."
        }
        $periodNumber = [int]$period.Caption
        if ($periodNumber -eq 0) {
          $periodNumber = $null
        }
        $lessons.Add([pscustomobject]@{
          Room = $room.Code
          Date = $date
          Start = $startTime
          End = ([TimeSpan]::Parse([string]$atom.End)).ToString("hh\:mm")
          Period = $periodNumber
          Subject = [string]$atom.SubjectText
          ClassName = [string]$atom.GroupsNames
        })
      }
    }
  }
  Write-Host "Fetched $($room.Code)"
  Start-Sleep -Milliseconds 250
}

$scriptDirectory = Split-Path -Parent $MyInvocation.MyCommand.Path
$dataDirectory = Join-Path $scriptDirectory "data"
New-Item -ItemType Directory -Path $dataDirectory -Force | Out-Null
$databasePath = Join-Path $dataDirectory "classrooms.db"
$database = [LocalSqliteDatabase]::new($databasePath)

try {
  $database.Execute(@"
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS rooms (
  code TEXT PRIMARY KEY,
  floor_number INTEGER NOT NULL,
  room_number INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS periods (
  period_number INTEGER PRIMARY KEY
);
CREATE TABLE IF NOT EXISTS lessons (
  id INTEGER PRIMARY KEY,
  room_code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
  lesson_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  period_number INTEGER REFERENCES periods(period_number),
  subject TEXT NOT NULL,
  class_name TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS lessons_room_date_time
  ON lessons(room_code, lesson_date, start_time);
"@)
  $lessonColumns = @($database.Query("PRAGMA table_info(lessons);"))
  if (-not ($lessonColumns | Where-Object { $_["name"] -eq "period_number" })) {
    $database.Execute("ALTER TABLE lessons ADD COLUMN period_number INTEGER;")
  }
  $database.Execute("BEGIN IMMEDIATE;")
  try {
    $database.Execute("DELETE FROM lessons; DELETE FROM rooms; DELETE FROM periods;")
    foreach ($periodNumber in $periodNumbers) {
      $database.Execute("INSERT INTO periods (period_number) VALUES ($periodNumber);")
    }
    foreach ($room in $targets) {
      $database.Execute("INSERT INTO rooms (code, floor_number, room_number) VALUES ($(ConvertTo-SqlLiteral $room.Code), $($room.Floor), $($room.Number));")
    }
    foreach ($lesson in $lessons) {
      $periodValue = "NULL"
      if ($null -ne $lesson.Period) {
        $periodValue = [string]$lesson.Period
      }
      $database.Execute(@"
INSERT INTO lessons (room_code, lesson_date, start_time, end_time, period_number, subject, class_name)
VALUES ($(ConvertTo-SqlLiteral $lesson.Room), $(ConvertTo-SqlLiteral $lesson.Date), $(ConvertTo-SqlLiteral $lesson.Start), $(ConvertTo-SqlLiteral $lesson.End), $periodValue, $(ConvertTo-SqlLiteral $lesson.Subject), $(ConvertTo-SqlLiteral $lesson.ClassName));
"@)
    }
    $database.Execute("COMMIT;")
  }
  catch {
    $database.Execute("ROLLBACK;")
    throw
  }

  $exportedRooms = [System.Collections.Generic.List[object]]::new()
  $periodRows = @($database.Query("SELECT period_number FROM periods ORDER BY period_number;"))
  $exportedPeriods = @($periodRows | ForEach-Object { [int]$_["period_number"] })
  $roomRows = @($database.Query("SELECT code, floor_number, room_number FROM rooms ORDER BY floor_number, room_number;"))
  foreach ($roomRow in $roomRows) {
    $code = $roomRow["code"]
    $lessonRows = @($database.Query("SELECT lesson_date, start_time, end_time, period_number, subject, class_name FROM lessons WHERE room_code = $(ConvertTo-SqlLiteral $code) ORDER BY lesson_date, start_time;"))
    $schedule = @($lessonRows | ForEach-Object {
      $periodNumber = $null
      if ($null -ne $_["period_number"]) {
        $periodNumber = [int]$_["period_number"]
      }
      [pscustomobject]@{
        date = $_["lesson_date"]
        start = $_["start_time"]
        end = $_["end_time"]
        period = $periodNumber
        subject = $_["subject"]
        className = $_["class_name"]
      }
    })
    $exportedRooms.Add([pscustomobject]@{
      code = $code
      floor = [int]$roomRow["floor_number"]
      number = [int]$roomRow["room_number"]
      schedule = $schedule
    })
  }

  $integrity = @($database.Query("PRAGMA integrity_check;"))
  $lessonColumns = @($database.Query("PRAGMA table_info(lessons);"))
  $exportedLessonCount = [int](($exportedRooms | ForEach-Object { $_.schedule.Count } | Measure-Object -Sum).Sum)
  if ($integrity.Count -ne 1 -or $integrity[0]["integrity_check"] -ne "ok") {
    throw "SQLite integrity check failed."
  }
  if ($roomRows.Count -ne $targets.Count) {
    throw "The classroom count in SQLite does not match the requested rooms."
  }
  if ($exportedLessonCount -ne $lessons.Count) {
    throw "The lesson count in SQLite does not match the imported data."
  }
  if ($periodRows.Count -ne $periodNumbers.Count) {
    throw "The period count in SQLite does not match the imported timetable."
  }
  if ($lessonColumns | Where-Object { $_["name"] -match "teacher" }) {
    throw "Teacher data must not be stored in SQLite."
  }

  $periodJson = ConvertTo-Json -InputObject @($exportedPeriods) -Compress
  $json = ConvertTo-Json -InputObject @($exportedRooms) -Depth 8 -Compress
  $exportPath = Join-Path $scriptDirectory "bakalari-data.js"
  $encoding = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($exportPath, "window.bakalariPeriods = $periodJson;`nwindow.bakalariRooms = $json;`n", $encoding)
}
finally {
  $database.Dispose()
}

Write-Host "Saved $($targets.Count) classrooms and $($lessons.Count) anonymized lessons to $databasePath"
Write-Host "Wrote browser data to $(Join-Path $scriptDirectory 'bakalari-data.js')"
