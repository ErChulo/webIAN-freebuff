/* The three life-table script letters, bundled so \lx, \Lx and \Dx render on a
   system with no math face installed: a WOFF2 subset of Latin Modern Math
   holding U+2113, U+2112 and U+1D49F and nothing else. The subset is renamed
   "Act Life Script" because the GUST Font License reserves the upstream name
   for unmodified copies; the copyright notice stays in the font's own name
   table, and README2 records the provenance.

   It is a data URI rather than a file because the shadow stylesheet is
   constructed from a string and has no base URL of its own: a relative url()
   there would resolve against the page, which a component cannot rely on. At
   2576 bytes of WOFF2 (3436 of base64) it costs less than a rule. */
export const lifeScriptFont = [
  'data:font/woff2;base64,',
  'd09GMk9UVE8AAAoQAA0AAAAAEJAAAAnCAAH1gQAAAAAAAAAAAAAAAAAAAAAAAAAADZF9GhYbEBxwH4IYBmAAfAE2AiQDKAQG',
  'BYZ8ByAbqg8jEbaDssJT/GUC1Zs+OkDjpHGpaSRzUmqcFMW7HvlJRlQyTv7k5tLf73HwxNu9f2bu7gvJKvlkZbGEqlTfNToy',
  'cQBczhUps/IpOQLHkPs5W0jbnaYwyRaFlSfM5T+xj0+f09yCp7+0y7cS8wmIg5LDkuJnkAwoNgblACkAsISn7qmAsqvp2NRE',
  'kQxIAAv7/465vcd5vX3eI+k8lZZVBQBWRTMrOvT/mnuz+4pJOU0dEGlyBlCmr9nJbPZvibbsUAGCcJWtq5A9hB1/BMKcceps',
  '+q9iWwlZ++JSi7cQHWt9drVgKSIS/Aos+5OT8FVfgn2MEQr+ycz2eNoTpD1R25NMe7DVNcrd3HG3es+H/3EP9/oV7vHBbl/v',
  'tSvc+b9v+2YfPBTBGT8iiCOVfKpoZgBjZZjMkJXzpmO71eps3OCGTJqTtebd0RJ62oMtB4N2q9m3JUNvU91q8VFv1DG8SOhg',
  '7Pt/mjtJ39uC/Bg4iSXYFUz510wvSQoT4h+c0WtupGupnLoKwYpd3HbGzWbRNfi6hpNCPm6/2ccM/XtrLj7P2oJP3W455Y2v',
  '7jfxnnR636uPMRgK+bY4SZl/ygZv0DRUz0p4aJf9lmXB/msqkkoyR4/Ks/AjcefO/wf7hsgGZ1wVweKk5MpTPWxWWi12vkMd',
  'HzsYe+9m+7nCJcUzdomYe+mCa3jYvrvmxzf+n/KlfSbss8kDj2waOY4DC0aoE8DD681mA35FDgRC9+Ue3oO60K6rcRILmZ0I',
  'wcsFa8HB5aqte/Y5u4dIQTeKDkLwDHh54vHCoyhHjliXWPfDupEY3xb2vfZ99qNv8F+/9VrfT/0+MzOudrWgDfgEHdnMFsKF',
  'v4xl/fQF/y+AfbW9Erbfdh/QyLLk9ic2DQzDoR71oYow4uFBLEKWxxzqLSMvH0CHcXQ+o/Netw8+CNViDRiwXD3z6TevBBxh',
  'j1T/NC+E5nZHo7+c+OXPPmtTcsbdiRB537/Fqz/dun31J4oiC+qP3+cetkZPQkecgk4221sKzxb+F8fupy+4hqfsXZWheiW/',
  'Pr9GPUMuhPrDK68u+0r6yxc0oD5YHQDxI5Py+0lHqyP0TOvVE6gFRtTQxdBoHhEI9dFaMGgERWlA9hWEPYnfZ8oXIgqPR3aH',
  '4ImEJ0atl61n8PsR8oV/iypcuN3e8uqjFJ3l338dsvYfh45IJRyy2dKL04Xzdsn7+IMfjMXtpqrGCOmV5wUwIdnge+LLzSPM',
  'lZIHuAOhuehM5Wr42VsfqIsgjIgQDISDfMQbIYLGiYLGq/GUHJ/omxfnQB6w5x1Vr498IU6wCdOSM96mOMLef+13Hxx/4d+u',
  'k3t+3rP8a/pP8jCzdbINGwm5GQEb+jEowSzSIpKA2ZvhCvXlHb1Gu5k2W+a1pcQimbacjmH0s31069JEqUkn47lf/gDbbN1f',
  '/LLwF17h5OoopcRCABYEJTlecuplXqC2SiPGj8WdGWDldN61y1ALK4bWtyp/9kmiwhHPqM3JbELOJ3SkYZZMaGoZX/OUvPaz',
  'SfSiJWU0kaFuZSo2STxhfxNE8j2zaaTZjG1rQVUeR0mcTT4qUPK1AANEuhIxvG/cvKBRcMjBpJTUNCWVi+dypmgkeqT+3LLc',
  'HtEjYU1URS2ogsgIs8Eq/8yXcgPhqtlK3wehLsRGQIABd3yWbC5c9d/zx9vrPAdfHfPaBZWJPZbueW5TWJ3v3sK3MleUXMF1',
  '6L8fjTDz9aG6GKKICeFAlLzZxhIpLb7Yt1fc83AmjrAKYfnOeJQ+JvIW+eNx1jZY27v+3fP3nn3sdYtazQZCYgZAgyBWSmUm',
  'aByRFHcFuNBoyWGj08yZxrz+tlmMs2N015KnMskQI5DZVDzwVxiZjjaKLwC8xjOKcszE8WLPVRulEqPHzE4OsBI67qqlq/Uq',
  'uhZYhT8RUT5KzOjN2awk9yUyaMFkyZqWKScP91KpdZzNYhT5VE+ImOpWvQTypemiOTU6DyIYw8lCMVI+F9zA43RK4a8aR99a',
  'DWalrJZWsjkx12LKhtgj9zcva+1RPRZOiUkxE0yB6Iix4SoSrBZ6GDIKH/x1ETbuPRFpFe913oNvjgXtssrHXkiPPPcprN73',
  'YOG7mWtLbuAmDMBl+OqDEKkgWJkan+tbE9cgz1uHUUkaz9IX5G04Ss7MeE7XH3t+27Phc5dKKKRmCAzoxFqpzzRNI4biLkBj',
  'aKgy0+gws2bb26Ywwg7T+aWdSiYDDE9mXbFTlZWd0VYJBBfv8IpiHZC4XuL5BHUYu9Pyl9JJVy997Wm4Y5VE/hqJjNacyYpy',
  'TyKNJoyWLGqpUlq7KX0dZjMYgpHqJL9xL3+pr9SceRhFcTzZKEXGF4IfeJHOKe5N4+wFrjcpwYyU1lJKJpfINZsSGU3LKkTi',
  'dDEVTBoaIi2BcxtwLoleUe/RpUVZGf/2rwEIiyB3ZiuC4LLeD65Zb08BnIymFLlBPP7mjBXa+xQCb9fx4xW9ec6ZQ9WbPyCM',
  '+XYcS24Qc2YWCT7dHV+CUQyK4owDxQUnBINgYde69J240kiu7b9U4DDQiTwBPQj8j2SYRpsuUyDGM1XYzUmBp1ikMUPjgqbD',
  'NLmn6zkyXNfrZKEuwTCDqupcOGmzmCcX4JYDdBlzyrisEyD3yF6oSaDe83q0HGfCVD7g7DpgCDJb5Qe6mLn6YfjjysGEt+pB',
  '2YmNu27Wu8DWrRfLW3JEQbENi0oVnJX3PYrxfTGJfbV5fHD7c2ytlht6hWiiqWcAUBLxgDUzFzYNrsISWLxSIMbvBfWmCCLB',
  'tiMBmxzVJhmuoQQL7ZgJQV6f8KD5q5G/q67+XDXWq/yvs5v5APA8a8ITeF++SXR9++Pu9cvjA+CM4o1ty8paEq2nF/H2het6',
  'LCvIKdx0MOXyhiAzgWSja/AVpsMD0pwR+oEr7nLr6ywXkF+AZCFSfiUrnuqdbHDVyKOWMNkmVJOZI/jWJjtxWkcd9S7iPsqf',
  'Wsf6SVpp9AOCdrPVZiyqdcFLNOwtwpjWHxJXasb8jw7gJJZgVzDlsLWcMClMiH9wZpUb6Voqp65CmrFiV4jrHPEWlSn4Sup/',
  'ky0DS3mQpAkhHywz004wzA8swSxl+c2lMkABL0xi7Tbkuk1SWirc1ROxZQ5mmUzpV/ebgKWMyad4dCQ3QnSTA0BGp99M6bjR',
  'oMznLWA+FJ7WHdNQjNipE5g8HbetMLGZLRC7rd/PqaRjzXAls7hfGZE5cbCt4OFxAM6nYkpX6WfK0i0+6o3+nRTou5OnqrS/',
  'vX/k7CJ1tdWbHEmc3P2UiIWoTmullpzkuIVYassqRPbxiKdGzN5GO9OCWJC36EjH56JG9O2+AAA=',
].join('');
