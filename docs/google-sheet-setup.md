# Google Sheet setup

This puts the tracker in a Google Sheet of your own, so that a team can share results.

First run `python build.py` (for your own project, add `--content my-project`). It writes the four files you need to `sheet/`.

## 1. Create the Sheet and the script

1. Open <https://sheets.new> and give the Sheet a name.
2. In **File → Settings**, choose your time zone. Results are stamped with it.
3. Open **Extensions → Apps Script**.

## 2. Add the four files

The names must match exactly. Type them without an ending, because the editor adds it.

| In the editor | Name | Paste the contents of |
|---|---|---|
| Open `Code.gs` and replace everything in it | | `sheet/Code.gs` |
| **+ → Script** | `Page` | `sheet/Page.gs` |
| **+ → Script** | `Seed` | `sheet/Seed.gs` |
| **+ → HTML** | `Index` | `sheet/Index.html` |

Remove the sample lines from each new file before you paste, and save with Ctrl+S.

## 3. Load the content

1. Choose **importContent** in the toolbar and click **Run**.
2. Google asks for permission the first time. It warns that the app isn't verified, which is normal for a script in your own account: open **Advanced** and continue. The script asks for this one spreadsheet and your email address, which it uses to recognise you.
3. The log ends with a line such as `Imported release-1…: 410 steps, 116 features.`

## 4. Publish the page

1. Choose **Deploy → New deployment**, then **Web app** as the type.
2. Set **Execute as** to **Me**.
3. Set **Who has access** to the people who should see it. Choose **Anyone** if some of them have no Google account.
4. Click **Deploy** and copy the web app address. That is the link for your team.

The Sheet itself can stay private.

## 5. Decide who may mark results

People with an account in your own organisation can mark results straight away. Anyone else needs a code:

1. Open the **Access** tab and type a name in a new row. A code appears beside it.
2. Send that person the code. The page asks for it the first time they mark something.
3. To stop a code, write `No` under **Can mark**.

With a personal Gmail account there is no organisation, so give yourself a code too if the page doesn't recognise you.

## Updating later

**New content:** build again, paste the new `Seed.gs`, save, and run **updateContent**. Results stay with their steps, even when the numbers change. If it stops before it has finished, run it again.

**A new version of the page:** paste the changed files and save. Then open **Deploy → Manage deployments**, click the pencil, choose **New version** and click **Deploy**. The address stays the same.

## If something goes wrong

| What you see | What to do |
|---|---|
| The page asks you to paste a file again | Copy that file from `sheet/`, replace everything in the editor, save, and publish a new version |
| "The script file Seed is missing" | Check that the file is called `Seed` and is saved |
| "There is content already" | Run **updateContent** instead of importContent |
| "The content is being updated" for more than a few minutes | Run **updateContent** again |
| Visitors are asked to sign in | Set **Who has access** to **Anyone** in **Manage deployments** |
